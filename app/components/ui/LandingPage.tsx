import { Link, useLocation, useNavigate } from "react-router"
import { User, Calendar as CalendarIcon, Save } from "lucide-react"
import * as React from "react"
import { format, set } from "date-fns"
import { Wallet } from "lucide-react"
import { Banknote } from "lucide-react";
import { TrendingUp, TrendingDown } from "lucide-react"
import { ChevronDown, ChevronUp, Pencil, Trash2 } from "lucide-react"
import { Receipt } from "lucide-react"
import { Home } from "lucide-react"
import { Settings } from "lucide-react"
import { X, ListFilter } from "lucide-react"
import { CircleCheckBig, ChartPie } from "lucide-react"
import { useEffect, useState } from "react"
import { getDailyBudget, updateDailyBudget } from "../../services/budget"
import { AUTH_API_URL, getUserIdFromToken } from "../../services/auth"
import { addExpense, updateExpense, deleteExpense } from "../../services/expense";
import type { CreateExpenseData } from "../../services/expense";
import { getExpenses } from "../../services/expense";
import type { Expense } from "../../services/expense";
import { ChartContainer, ChartLegend, ChartLegendContent, type ChartConfig } from "./chart"
import { Button } from "./button"
import { PieChart, Pie, Cell, Tooltip } from "recharts"

import {
    NavigationMenu,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    navigationMenuTriggerStyle,
} from "./navigation-menu"

export default function AppNavigation() {
    const location = useLocation()
    const navigate = useNavigate()
    const [isDropdownOpen, setIsDropdownOpen] = React.useState(false)
    const [success, setSuccess] = useState("")

    // Get today's date
    const today = format(new Date(), "MM/dd/yy")

    const isActive = (path: string) =>
        location.pathname === path
            ? "underline underline-offset-4 decoration-2"
            : "no-underline"

    const handleLogout = () => {
        const confirmLogout = window.confirm("Do you really want to logout?");
        if (!confirmLogout) return;

        localStorage.removeItem("token");

        setSuccess("Logged out successfully!");

        // Hide popup and redirect after 2 seconds
        setTimeout(() => {
            setSuccess("");
            navigate("/login");
        }, 2000);
    };

    // In your component
    const [userName, setUserName] = useState<string>("");

    // Fetch user info on mount
    useEffect(() => {
        const fetchUser = async () => {
            const userId = getUserIdFromToken(); // <-- get the ID here
            if (!userId) return; // exit if no user ID

            try {
                const res = await fetch(`${AUTH_API_URL}/${userId}`, {
                    headers: {
                        "Content-Type": "application/json",
                    },
                });
                if (!res.ok) throw new Error("Failed to fetch user info");
                const data = await res.json();
                setUserName(data.name); // set user name
            } catch (err) {
                console.error(err);
            }
        };

        fetchUser();
    }, []);

    // Helper to get start (Monday) and end (Sunday) of current week
    const getCurrentWeekRange = (): string => {
        const now = new Date();
        const dayOfWeek = now.getDay();

        const monday = new Date(now);
        monday.setDate(now.getDate() - ((dayOfWeek + 6) % 7)); // Monday

        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6); // Sunday

        const options: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" };
        return `${monday.toLocaleDateString("en-US", options)} - ${sunday.toLocaleDateString("en-US", options)}`;
    };


    const [amount, setAmount] = useState<string>("");
    const [category, setCategory] = useState("🍔 Food");
    const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
    const [note, setNote] = useState("")
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!amount) return;

        const userId = getUserIdFromToken();
        if (!userId) return alert("User not found");

        setLoading(true);
        try {
            const data: CreateExpenseData = {
                userId,
                amount: Number(amount),
                category,
                date,
                note,
            };
            const res = await addExpense(data);

            // Show success popup
            setSuccess("Expense added successfully!");

            // Hide popup automatically after 3 seconds
            setTimeout(() => setSuccess(""), 3000);

            // Reset form fields
            setAmount("");
            setCategory("🍔 Food");
            setNote("");

            console.log(res);
        } catch (err: any) {
            console.error(err);
            alert(err.message || "Failed to add expense");
        } finally {
            setLoading(false);
        }
    };

    const [openExpenseId, setOpenExpenseId] = useState<number | null>(1)

    const [open, setOpen] = useState(false)
    const [showLogoutModal, setShowLogoutModal] = useState(false);
    const [dailyBudget, setDailyBudget] = useState<number>(0);

    useEffect(() => {
        const userId = getUserIdFromToken();
        if (!userId) {
            console.error("No userId found in token");
            return;
        }

        getDailyBudget(userId)
            .then((budget) => {
                console.log("Fetched daily budget:", budget);
                setDailyBudget(budget);
            })
            .catch((err: Error) => console.error(err));
    }, []);

    const [dailyBudgetInput, setDailyBudgetInput] = useState("");
    const [error, setError] = useState("");

    // handleUpdateBudget
    const handleUpdateBudget = async () => {
        if (!dailyBudgetInput || Number(dailyBudgetInput) <= 0) return;

        try {
            const userId = getUserIdFromToken();
            if (!userId) throw new Error("User not logged in");

            const updated = await updateDailyBudget({
                userId,
                dailyBudget: Number(dailyBudgetInput),
            });

            console.log("Budget updated:", updated);
            setDailyBudget(updated.budget.dailyBudget);

            // Show success message temporarily
            setSuccess("Budget updated successfully!");
            setOpen(false); // close modal

            // Clear success after 2 seconds
            setTimeout(() => setSuccess(""), 2000);

        } catch (err: any) {
            console.error(err);
            setError(err.message || "Failed to update budget");
        }
    };

    const [expenses, setExpenses] = useState<Expense[]>([]);

    const fetchExpenses = async () => {
        const userId = getUserIdFromToken();
        if (!userId) return;

        try {
            const data = await getExpenses(userId);
            setExpenses(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchExpenses();
    }, []);

    const expenseHandleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!amount) return

        const userId = getUserIdFromToken()
        if (!userId) return alert("User not found")

        setLoading(true)

        try {
            if (editingExpenseId) {
                // UPDATE
                await updateExpense({
                    id: editingExpenseId,
                    amount: Number(amount),
                    category,
                    date,
                    note,
                })

                setSuccess("Expense updated successfully!")
            } else {
                // ADD
                await addExpense({
                    userId,
                    amount: Number(amount),
                    category,
                    date,
                    note,
                })

                setSuccess("Expense added successfully!")
            }

            // reset
            setAmount("")
            setCategory("🍔 Food")
            setDate(new Date().toISOString().split("T")[0])
            setNote("")
            setEditingExpenseId(null)

            await fetchExpenses()
            setTimeout(() => setSuccess(""), 3000)

        } catch (err: any) {
            alert(err.message || "Operation failed")
        } finally {
            setLoading(false)
        }
    }


    // Helper to map categories to emojis
    const getEmoji = (category: string) => {
        switch (category) {
            case "Food": return "🍔";
            case "Transport": return "🚗";
            case "Bills": return "💡";
            case "Shopping": return "🛍️";
            default: return "";
        }
    };

    // Calculate total spent
    const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);

    // Calculate remaining budget
    const remaining = dailyBudget - totalSpent;

    // Calculate progress in percent
    const progressPercent = dailyBudget > 0 ? Math.min((totalSpent / dailyBudget) * 100, 100) : 0;

    // Weekly budget = dailyBudget * 7
    const weeklyBudget = dailyBudget * 7;

    // Total spent this week (you can filter your expenses if needed by date)
    const totalSpentThisWeek = expenses.reduce((sum, expense) => sum + expense.amount, 0);

    // Savings = weekly budget - total spent
    const savings = weeklyBudget - totalSpentThisWeek;

    // Percentage used
    const percentUsed = weeklyBudget > 0 ? Math.min((totalSpentThisWeek / weeklyBudget) * 100, 100) : 0;

    const isOverBudget = totalSpent > dailyBudget;

    const [editingExpenseId, setEditingExpenseId] = useState<number | null>(null)

    const [deleteExpenseId, setDeleteExpenseId] = useState<number | null>(null);

    const handleDelete = (id: number) => {
        deleteExpense(id); // Call your delete function here
        setSuccess("Expense deleted successfully");
        setDeleteExpenseId(null);

        // Hide success message after 3 seconds
        setTimeout(() => setSuccess(""), 3000);
    };

    const categoryData = ["Food", "Transport", "Bills", "Shopping", "Other"].map(cat => {
        const total = expenses
            .filter(exp => exp.category.includes(cat)) // match emoji+category
            .reduce((sum, exp) => sum + exp.amount, 0);
        return { name: cat, value: total };
    }).filter(d => d.value > 0); // remove empty categories
    const COLORS = ["#00C49F", "#FFBB28", "#FF8042", "#0088FE", "#AA00FF"];

    const totalCategorySpent = categoryData.reduce(
        (sum, item) => sum + item.value,
        0
    );

    const categoryWithPercent = categoryData.map(cat => ({
        ...cat,
        percent:
            totalCategorySpent > 0
                ? Math.round((cat.value / totalCategorySpent) * 100)
                : 0,
    }));

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const { name, value, percent } = payload[0].payload;

            return (
                <div className="bg-white px-4 py-2 rounded-lg shadow border text-sm">
                    <p className="font-medium">{name}</p>
                    <p>Amount: ₱{value.toLocaleString()}</p>
                    <p>{percent}%</p>
                </div>
            );
        }

        return null;
    };

    const [categoryFilter, setCategoryFilter] = useState("All");
    const [dateFilter, setDateFilter] = useState("all");

    const isWithinDateFilter = (dateStr: string) => {
        const expenseDate = new Date(dateStr);
        const now = new Date();

        switch (dateFilter) {
            case "today":
                return expenseDate.toDateString() === now.toDateString();

            case "week": {
                const startOfWeek = new Date(now);
                startOfWeek.setDate(now.getDate() - now.getDay());
                startOfWeek.setHours(0, 0, 0, 0);
                return expenseDate >= startOfWeek;
            }

            case "month":
                return (
                    expenseDate.getMonth() === now.getMonth() &&
                    expenseDate.getFullYear() === now.getFullYear()
                );

            default:
                return true;
        }
    };

    const filteredExpenses = expenses.filter(expense => {
        const categoryMatch =
            categoryFilter === "All" || expense.category.includes(categoryFilter);

        const dateMatch = isWithinDateFilter(expense.date);

        return categoryMatch && dateMatch;
    });


    return (
        <>
            {/* Logout Success Popup */}
            {success && (
                <div className="fixed top-20 right-5 z-50">
                    <div className="bg-green-500 text-white px-4 py-2 rounded shadow-lg flex items-center animate-slide-in">
                        <CircleCheckBig className="inline-block mr-2 h-5 w-5 text-white" />
                        {success}
                    </div>
                </div>
            )}

            {/* Logout Confirmation Modal */}
            {showLogoutModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="bg-white rounded-xl p-6 shadow-lg w-80">
                        <h2 className="text-lg font-bold mb-4">Confirm Logout</h2>
                        <p className="mb-6">Do you really want to logout?</p>
                        <div className="flex justify-end gap-4">
                            <button
                                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                                onClick={() => setShowLogoutModal(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="px-4 py-2 bg-black text-white rounded hover:bg-black/80"
                                onClick={() => {
                                    localStorage.removeItem("token");
                                    setShowLogoutModal(false);
                                    setSuccess("Logged out successfully!");

                                    // Ensure popup shows on top
                                    setTimeout(() => {
                                        setSuccess("");
                                        navigate("/login");
                                    }, 2000);
                                }}
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            )}


            {/* Navigation Bar */}
            <div className="fixed top-0 left-0 right-0 z-50 shadow-md bg-white h-20">
                <div className="max-w-7xl mx-auto h-full px-6 flex items-center justify-between">
                    {/* Logo (Left) */}
                    <div className="flex items-center gap-2 font-bold text-3xl">
                        <img src="/spendr_logo.png" alt="Spendr Logo" className="h-8 w-8" />
                        Spendr
                    </div>

                    {/* Navigation (Center) */}
                    <NavigationMenu>
                        <NavigationMenuList className="flex gap-4">
                            <NavigationMenuItem>
                                <NavigationMenuLink asChild>
                                    <Link
                                        to="/landing"
                                        className={`${navigationMenuTriggerStyle()} flex flex-row items-center gap-2 text-lg ${isActive("/landing")}`}
                                    >
                                        <Home className="h-4 w-4 text-black" />
                                        <span>Dashboard</span>
                                    </Link>
                                </NavigationMenuLink>
                            </NavigationMenuItem>
                        </NavigationMenuList>
                    </NavigationMenu>

                    {/* Calendar + User (Right) */}
                    <div className="flex items-center gap-4 relative">
                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground border px-3 py-1 rounded-md bg-black/5">
                            <CalendarIcon className="h-4 w-4" />
                            {today}
                        </div>

                        <div className="relative">
                            <User
                                className="h-6 w-6 cursor-pointer text-muted-foreground hover:text-foreground transition-colors"
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            />
                            {isDropdownOpen && (
                                <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-50">
                                    {/* Show user's name */}
                                    <div className="px-4 py-2 text-sm font-medium text-gray-700 border-b">
                                        {userName || "User"}
                                    </div>

                                    <button
                                        className="w-full text-left px-4 py-2 hover:bg-gray-100"
                                        onClick={() => setShowLogoutModal(true)}
                                    >
                                        Logout
                                    </button>
                                </div>
                            )}

                        </div>
                    </div>
                </div>
            </div>

            {/* Welcome Section */}
            <div className="mt-32 max-w-7xl mx-auto px-6">
                <h1 className="text-4xl font-bold">Welcome back!</h1>
                <p className="text-lg text-muted-foreground mt-2">
                    Let's manage your expenses.
                </p>
            </div>

            {/* Cards Section */}
            <div className="max-w-7xl mx-auto px-6 mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Today's Budget Card */}
                <div className="bg-white p-6 rounded-lg shadow-lg">
                    {/* Header */}
                    <div className="flex items-center gap-2 mb-4">
                        <Wallet className="h-5 w-5 text-black" />
                        <h2 className="text-xl font-semibold">Today's Budget</h2>

                        {/* Right side */}
                        <div className="ml-auto flex items-center gap-3">
                            {/* Status Badge */}
                            <div
                                className={`flex items-center px-2 py-1 rounded-full ${isOverBudget ? "bg-red-100" : "bg-green-100"
                                    }`}
                            >
                                {isOverBudget ? (
                                    <TrendingDown className="h-4 w-4 text-red-500" />
                                ) : (
                                    <TrendingUp className="h-4 w-4 text-green-500" />
                                )}
                                <span
                                    className={`text-sm font-medium ml-1 ${isOverBudget ? "text-red-500" : "text-green-500"
                                        }`}
                                >
                                    {isOverBudget ? "Overspending" : "On Track"}
                                </span>
                            </div>

                            {/* Settings */}
                            <button onClick={() => setOpen(true)}>
                                <Settings className="h-5 w-5 text-black" />
                            </button>
                        </div>
                    </div>

                    {/* Budget, Spent, Remaining */}
                    <div className="flex justify-between text-lg mb-4">
                        <div>
                            <p className="text-sm text-muted-foreground">BUDGET</p>
                            <p className="font-bold text-2xl">
                                ₱{dailyBudget.toLocaleString()}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">SPENT</p>
                            <p
                                className={`font-bold text-2xl ${isOverBudget ? "text-red-500" : "text-green-600"
                                    }`}
                            >
                                ₱{totalSpent.toLocaleString()}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-muted-foreground">REMAINING</p>
                            <p
                                className={`font-bold text-2xl ${remaining < 0 ? "text-red-500" : "text-green-600"
                                    }`}
                            >
                                ₱{remaining.toLocaleString()}
                            </p>
                        </div>
                    </div>

                    {/* Progress */}
                    <div className="flex justify-between text-lg mb-2">
                        <p className="text-sm text-muted-foreground">Progress</p>
                        <p
                            className={`text-sm ${isOverBudget ? "text-red-500" : "text-green-600"
                                }`}
                        >
                            {progressPercent.toFixed(0)}%
                        </p>
                    </div>

                    {/* Progress Bar */}
                    <div
                        className={`h-2 rounded-full ${isOverBudget ? "bg-red-200" : "bg-green-200"
                            }`}
                    >
                        <div
                            className={`h-full rounded-full ${isOverBudget ? "bg-red-500" : "bg-green-500"
                                }`}
                            style={{ width: `${progressPercent}%` }}
                        />
                    </div>
                </div>

                {/* Weekly Summary Card */}
                <div className="bg-white p-6 rounded-lg shadow-lg">
                    {/* Header with title and week range */}
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <CalendarIcon className="h-5 w-5 text-black" />
                            <h2 className="text-xl font-semibold">Weekly Summary</h2>
                        </div>
                        <span className="text-sm text-muted-foreground">
                            {getCurrentWeekRange()}
                        </span>
                    </div>

                    {/* Cards Section (Weekly Budget & Savings) */}
                    <div className="flex gap-4 mb-4">
                        {/* Weekly Budget Card */}
                        <div className="flex justify-between p-4 bg-gray-100 rounded-lg w-1/2">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <Banknote className="h-6 w-6 text-muted-foreground" />
                                    <p className="text-sm text-muted-foreground">WEEKLY BUDGET</p>
                                </div>
                                <p className="font-bold text-3xl">₱{weeklyBudget.toLocaleString()}</p>
                            </div>
                        </div>

                        {/* Savings Card */}
                        <div className="flex justify-between p-4 bg-gray-100 rounded-lg w-1/2">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <TrendingUp className="h-6 w-6 text-green-500" />
                                    <p className="text-sm text-muted-foreground">SAVINGS</p>
                                </div>
                                <p className="font-bold text-3xl text-green-500">₱{savings.toLocaleString()}</p>
                            </div>
                        </div>
                    </div>

                    {/* Progress Section */}
                    <div className="flex justify-between text-lg mb-4">
                        <div className="flex items-center">
                            <p className="text-sm text-muted-foreground">Spent: ₱{totalSpentThisWeek.toLocaleString()}</p>
                        </div>
                        <div className="flex items-center">
                            <p className="text-sm">{percentUsed.toFixed(0)}% used</p>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="bg-green-200 h-2 rounded-full mb-4">
                        <div
                            className="bg-green-500 h-full rounded-full"
                            style={{ width: `${percentUsed}%` }}
                        ></div>
                    </div>
                </div>
            </div>

            {/* Spending by Category Section */}
            <div className="max-w-7xl mx-auto px-6 mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-lg shadow-lg md:col-span-2">
                    <h2 className="text-xl font-semibold flex items-center gap-2 mb-6">
                        <ChartPie className="h-5 w-5 text-black" />
                        Spending by Category
                    </h2>

                    <div className="flex flex-col items-center">
                        {categoryWithPercent.length === 0 ? (
                            /* EMPTY STATE */
                            <div className="flex flex-col items-center justify-center h-[320px] text-muted-foreground">
                                <ChartPie className="h-12 w-12 mb-3 opacity-40" />
                                <p className="text-lg font-medium">
                                    No expenses recorded yet
                                </p>
                                <p className="text-sm mt-1">
                                    Add an expense to see your spending breakdown
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Pie Chart */}
                                <PieChart width={320} height={320}>
                                    <Pie
                                        data={categoryWithPercent}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={90}
                                        outerRadius={130}
                                        paddingAngle={2}
                                    >
                                        {categoryWithPercent.map((entry, index) => (
                                            <Cell
                                                key={index}
                                                fill={COLORS[index % COLORS.length]}
                                            />
                                        ))}
                                    </Pie>

                                    <Tooltip content={<CustomTooltip />} />
                                </PieChart>

                                {/* Legend BELOW the pie */}
                                <div className="flex flex-wrap justify-center gap-6 mt-4">
                                    {categoryWithPercent.map((cat, index) => (
                                        <div
                                            key={cat.name}
                                            className="flex items-center gap-2 text-sm font-medium"
                                            style={{ color: COLORS[index % COLORS.length] }}
                                        >
                                            <span
                                                className="h-3 w-3 rounded-sm"
                                                style={{ backgroundColor: COLORS[index % COLORS.length] }}
                                            />
                                            <span>
                                                {cat.name} ({cat.percent}%)
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>

                </div>
            </div>

            {/* Add Expense Section */}
            <div className="mt-32 max-w-7xl mx-auto px-6">
                <h1 className="text-4xl font-bold">Add Expense</h1>
                <p className="text-lg text-muted-foreground mt-2">
                    Record a new expense.
                </p>
            </div>

            {/* Add Expense + Recent Expenses */}
            <div className="mt-8 mb-8 max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                    {/* Add Expense Form */}
                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <form className="space-y-6" onSubmit={expenseHandleSubmit}>
                            {/* Amount & Category */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium">Amount (₱)</label>
                                    <input
                                        type="number"
                                        placeholder="0.00"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        className="w-full mt-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-black"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium">Category</label>
                                    <select
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        className="w-full mt-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-black"
                                    >
                                        <option>🍔 Food</option>
                                        <option>🚗 Transport</option>
                                        <option>💡 Bills</option>
                                        <option>🛍️ Shopping</option>
                                        <option>📦 Other</option>
                                    </select>
                                </div>
                            </div>

                            {/* Date */}
                            <div>
                                <label className="text-sm font-medium">Date</label>
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="w-full mt-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-black"
                                />
                            </div>

                            {/* Note */}
                            <div>
                                <label className="text-sm font-medium">Note <span className="text-muted-foreground">(optional)</span></label>
                                <textarea
                                    placeholder="Add a note..."
                                    rows={4}
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                    className="w-full mt-1 px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-black"
                                />
                            </div>

                            <button type="submit" className="w-full py-2 bg-black text-white rounded-lg">
                                {loading
                                    ? "Saving..."
                                    : editingExpenseId
                                        ? "Update Expense"
                                        : "Add Expense"}
                            </button>

                            {editingExpenseId && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setEditingExpenseId(null);
                                        setAmount("");
                                        setCategory("🍔 Food");
                                        setDate(new Date().toISOString().split("T")[0]);
                                        setNote("");
                                    }}
                                    className="w-full py-2 border rounded-lg"
                                >
                                    Cancel Edit
                                </button>
                            )}


                        </form>
                    </div>

                    {/* Recent Expenses */}
                    <div className="bg-white rounded-lg shadow-lg p-6">
                        {/* HEADER + FILTERS INLINE */}
                        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                            <h2 className="text-xl font-semibold flex items-center gap-2">
                                <Receipt className="h-5 w-5 text-black" />
                                Recent Expenses
                            </h2>

                            <div className="flex gap-2">
                                {/* Category Filter */}
                                <select
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                    className="border rounded-md px-3 py-1 text-sm"
                                >
                                    <option value="All">All</option>
                                    <option value="Food">🍔 Food</option>
                                    <option value="Transport">🚗 Transport</option>
                                    <option value="Bills">💡 Bills</option>
                                    <option value="Shopping">🛍️ Shopping</option>
                                    <option value="Other">📦 Other</option>
                                </select>

                                {/* Date Filter */}
                                <select
                                    value={dateFilter}
                                    onChange={(e) => setDateFilter(e.target.value)}
                                    className="border rounded-md px-3 py-1 text-sm"
                                >
                                    <option value="all">All Time</option>
                                    <option value="today">Today</option>
                                    <option value="week">This Week</option>
                                    <option value="month">This Month</option>
                                </select>
                            </div>
                        </div>

                        {filteredExpenses.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-64">
                                <Receipt className="h-12 w-12 text-gray-400 mb-4" />
                                <p className="text-lg font-medium mb-2">No expenses found</p>
                                <p className="text-sm text-gray-500">Try changing the filters</p>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {filteredExpenses.map((expense) => (
                                    <div key={expense.id} className="border rounded-xl">
                                        <button
                                            onClick={() =>
                                                setOpenExpenseId(openExpenseId === expense.id ? null : expense.id)
                                            }
                                            className="w-full flex items-center justify-between px-5 py-4"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl">
                                                    {getEmoji(expense.category)}
                                                </span>
                                                <span className="text-lg font-medium">
                                                    {expense.category}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <span className="text-lg font-semibold">
                                                    ₱{expense.amount}
                                                </span>
                                                {openExpenseId === expense.id ? (
                                                    <ChevronUp className="h-5 w-5 text-muted-foreground" />
                                                ) : (
                                                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                                                )}
                                            </div>
                                        </button>

                                        {openExpenseId === expense.id && (
                                            <div className="px-5 pb-4 space-y-4">
                                                {expense.note && (
                                                    <p className="italic text-muted-foreground">
                                                        "{expense.note}"
                                                    </p>
                                                )}

                                                <div className="flex items-center justify-between">
                                                    <span className="px-3 py-1 text-sm rounded-full bg-gray-100">
                                                        {new Date(expense.date).toLocaleDateString()}
                                                    </span>

                                                    <div className="flex gap-4">
                                                        <Pencil
                                                            className="h-5 w-5 cursor-pointer hover:text-black"
                                                            onClick={() => {
                                                                setEditingExpenseId(expense.id);
                                                                setAmount(expense.amount.toString());
                                                                setCategory(expense.category);
                                                                setDate(expense.date.split("T")[0]);
                                                                setNote(expense.note || "");
                                                            }}
                                                        />

                                                        <Trash2
                                                            className="h-5 w-5 cursor-pointer text-red-500 hover:text-red-600"
                                                            onClick={() =>
                                                                setDeleteExpenseId(expense.id)
                                                            }
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>


                    {/* Success notification */}
                    {success && (
                        <div className="fixed top-20 right-5 z-50">
                            <div className="bg-green-500 text-white px-4 py-2 rounded shadow-lg flex items-center animate-slide-in">
                                <CircleCheckBig className="inline-block mr-2 h-5 w-5 text-white" />
                                {success}
                            </div>
                        </div>
                    )}

                </div>
            </div>

            {/* delete expense confirmation modal */}
            {deleteExpenseId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-lg">

                        <h3 className="text-lg font-semibold mb-2">
                            Delete Expense?
                        </h3>

                        <p className="text-sm text-gray-600 mb-6">
                            This action cannot be undone.
                        </p>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setDeleteExpenseId(null)}
                                className="w-full py-2 border rounded-lg hover:bg-gray-100"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={async () => {
                                    try {
                                        await deleteExpense(deleteExpenseId); // Delete from backend
                                        setDeleteExpenseId(null); // Close modal
                                        await fetchExpenses(); // Refresh expenses list

                                        // Show success toast
                                        setSuccess("Expense deleted successfully!");
                                        setTimeout(() => setSuccess(""), 3000);
                                    } catch (err) {
                                        console.error(err);
                                    }
                                }}
                                className="w-full py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                            >
                                Delete
                            </button>

                        </div>
                    </div>
                </div>
            )}


            {/* Budget Settings Modal */}
            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                    <div className="w-full max-w-md bg-white rounded-xl p-6 shadow-lg relative">

                        {/* Close button */}
                        <button
                            onClick={() => setOpen(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                        >
                            <X className="h-5 w-5" />
                        </button>

                        {/* Header */}
                        <div className="flex items-center gap-2 mb-1">
                            <Wallet className="h-6 w-6 text-black" />
                            <h2 className="text-2xl font-bold">Budget Settings</h2>
                        </div>

                        <p className="text-sm text-gray-500 mb-6">
                            Set your daily spending limits
                        </p>

                        {/* Daily Budget */}
                        <div className="mb-5">
                            <label className="flex items-center gap-2 text-sm font-medium mb-2">
                                <CalendarIcon className="h-4 w-4" />
                                Daily Budget (₱)
                            </label>

                            <input
                                type="number"
                                value={dailyBudgetInput}
                                onChange={(e) => setDailyBudgetInput(e.target.value)}
                                className="w-full rounded-lg border px-4 py-3 text-lg focus:outline-none focus:ring-2 focus:ring-black"
                                placeholder="0"
                            />


                            <p className="mt-2 text-sm text-gray-500">
                                Maximum amount you plan to spend each day
                            </p>
                        </div>

                        {/* Save Button */}
                        <button
                            disabled={!dailyBudgetInput || Number(dailyBudgetInput) <= 0}
                            onClick={handleUpdateBudget}
                            className={`w-full flex items-center justify-center gap-2 rounded-lg py-3 font-semibold
                                ${!dailyBudgetInput || Number(dailyBudgetInput) <= 0
                                    ? "bg-gray-400 cursor-not-allowed text-white"
                                    : "bg-black text-white hover:bg-black/80"
                                }`}
                        >
                            <Save className="h-4 w-4" />
                            Save Changes
                        </button>
                    </div>
                </div>
            )}

        </>
    )
}
