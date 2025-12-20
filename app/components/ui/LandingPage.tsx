import { Link, useLocation, useNavigate } from "react-router"
import { User, Calendar as CalendarIcon, Save } from "lucide-react"
import * as React from "react"
import { format, set } from "date-fns"
import { Wallet } from "lucide-react"
import { Banknote } from "lucide-react";
import { TrendingUp } from "lucide-react"
import { ChevronDown, ChevronUp, Pencil, Trash2 } from "lucide-react"
import { Receipt } from "lucide-react"
import { Home } from "lucide-react"
import { Settings } from "lucide-react"
import { X } from "lucide-react"
import { CircleCheckBig } from "lucide-react"
import { useEffect, useState } from "react"
import { getDailyBudget, updateDailyBudget } from "../../services/budget"
import { getUserIdFromToken } from "../../services/auth"
import { addExpense } from "../../services/expense";
import type { CreateExpenseData } from "../../services/expense";


import {
    NavigationMenu,
    NavigationMenuItem,
    NavigationMenuLink,
    NavigationMenuList,
    navigationMenuTriggerStyle,
} from "./navigation-menu"

import { Button } from "./button"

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
                        <Wallet className="h-6 w-6 text-black" />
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
                                <div className="absolute right-0 mt-2 w-32 bg-white border rounded-md shadow-lg z-50">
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
                <div className="bg-white p-6 rounded-lg shadow-lg ">
                    <div className="flex items-center gap-2 mb-4">
                        <Wallet className="h-5 w-5 text-black" />
                        <h2 className="text-xl font-semibold align-middle">Today's Budget</h2>
                        {/* Right-aligned "+" button */}
                        <button
                            onClick={() => setOpen(true)}
                            className="ml-auto cursor-pointer"
                        >
                            <Settings className="h-5 w-5 text-black" />
                        </button>
                    </div>



                    {/* Budget, Spent, and Remaining on the same line */}
                    <div className="flex justify-between text-lg mb-4">
                        <div>
                            <p className="text-sm text-muted-foreground">BUDGET</p>
                            <p className="font-bold text-2xl">
                                ₱{dailyBudget.toLocaleString()}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">SPENT</p>
                            <p className="font-bold text-2xl">₱100</p>
                        </div>
                        <div>
                            <p className="text-sm text-muted-foreground">REMAINING</p>
                            <p className="font-bold text-2xl">₱400</p>
                        </div>
                    </div>

                    {/* Progress */}
                    <div className="flex justify-between text-lg mb-4">
                        <div className="flex items-center">
                            <p className="text-sm text-muted-foreground">Progress</p>
                        </div>
                        <div className="flex items-center">
                            <p className="font-small text-sm">20%</p>
                        </div>
                    </div>


                    {/* Progress Bar */}
                    <div className="bg-green-200 h-2 rounded-full">
                        <div className="bg-green-500 h-full" style={{ width: "20%" }}></div>
                    </div>
                </div>


                {/* Weekly Summary Card */}
                <div className="bg-white p-6 rounded-lg shadow-lg">
                    <div className="flex items-center gap-2 mb-4">
                        <CalendarIcon className="h-5 w-5 text-black" />
                        <h2 className="text-xl font-semibold">Weekly Summary</h2>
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
                                {/* Multiply dailyBudget by 7 */}
                                <p className="font-bold text-3xl">₱{dailyBudget * 7}</p>
                            </div>
                        </div>

                        {/* Savings Card */}
                        <div className="flex justify-between p-4 bg-gray-100 rounded-lg w-1/2">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <TrendingUp className="h-6 w-6 text-green-500" />
                                    <p className="text-sm text-muted-foreground">SAVINGS</p>
                                </div>
                                <p className="font-bold text-3xl text-green-500">+₱3,400</p>
                            </div>
                        </div>
                    </div>

                    {/* Progress Section */}
                    <div className="flex justify-between text-lg mb-4">
                        <div className="flex items-center">
                            <p className="text-sm text-muted-foreground">Spent: ₱100</p>
                        </div>
                        <div className="flex items-center">
                            <p className="font-small text-sm">{Math.round((100 / (dailyBudget * 7)) * 100)}% used</p>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="bg-green-200 h-2 rounded-full mb-4">
                        <div
                            className="bg-green-500 h-full"
                            style={{ width: `${Math.min((100 / (dailyBudget * 7)) * 100, 100)}%` }}
                        ></div>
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
                        <form className="space-y-6" onSubmit={handleSubmit}>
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

                            <button type="submit" className="w-full py-2 text-base bg-black text-white rounded-lg">
                                {loading ? "Adding..." : "Add Expense"}
                            </button>
                            {success && <p className="text-green-500 mt-2">{success}</p>}
                        </form>
                    </div>

                    {/* Recent Expenses */}
                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
                            <Receipt className="h-5 w-5 text-black" />
                            Recent Expenses
                        </h2>

                        {/* Placeholder for no expenses */}
                        <div className="flex flex-col items-center justify-center h-64">
                            <Receipt className="h-12 w-12 text-gray-400 mb-4" />
                            <p className="text-lg font-medium mb-2">No expenses yet</p>
                            <p className="text-sm text-gray-500">
                                Add your first expense to get started
                            </p>
                        </div>

                        {/* <div className="space-y-4"> */}
                        {/* Transportation (Expandable) */}
                        {/* <div className="border rounded-xl"> */}
                        {/* Header */}
                        {/* <button
                                    onClick={() =>
                                        setOpenExpenseId(openExpenseId === 1 ? null : 1)
                                    }
                                    className="w-full flex items-center justify-between px-5 py-4"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-2xl">🚗</span>
                                        <span className="text-lg font-medium">Transportation</span>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <span className="text-lg font-semibold">₱220</span>
                                        {openExpenseId === 1 ? (
                                            <ChevronUp className="h-5 w-5 text-muted-foreground" />
                                        ) : (
                                            <ChevronDown className="h-5 w-5 text-muted-foreground" />
                                        )}
                                    </div>
                                </button> */}

                        {/* Dropdown Content */}
                        {/* {openExpenseId === 1 && (
                                    <div className="px-5 pb-4 space-y-4">
                                        <p className="italic text-muted-foreground">
                                            "tric balikan, p2p trinoma balikan"
                                        </p>

                                        <div className="flex items-center justify-between">
                                            <span className="px-3 py-1 text-sm rounded-full bg-gray-100">
                                                Thursday, Dec 18
                                            </span>

                                            <div className="flex gap-4">
                                                <Pencil className="h-5 w-5 cursor-pointer hover:text-black" />
                                                <Trash2 className="h-5 w-5 cursor-pointer text-red-500 hover:text-red-600" />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div> */}

                        {/* Food (Collapsed) */}
                        {/* <div className="border rounded-xl px-5 py-4 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">🍔</span>
                                    <span className="text-lg font-medium">Food</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-lg font-semibold">₱50</span>
                                    <ChevronDown className="h-5 w-5 text-muted-foreground" />
                                </div>
                            </div>
                        </div> */}
                    </div>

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


                </div>
            </div>

        </>
    )
}
