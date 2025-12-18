import { Link, useLocation, useNavigate } from "react-router"
import { User, Calendar as CalendarIcon } from "lucide-react"
import * as React from "react"
import { format } from "date-fns"
import { Wallet } from "lucide-react"
import { Banknote } from "lucide-react";
import { TrendingUp } from "lucide-react"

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

    // Get today's date
    const today = format(new Date(), "MM/dd/yy")

    const isActive = (path: string) =>
        location.pathname === path
            ? "underline underline-offset-4 decoration-2"
            : "no-underline"

    const handleLogout = () => {
        navigate("/login")
    }

    return (
        <>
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
                                        className={`${navigationMenuTriggerStyle()} text-lg ${isActive(
                                            "/landing"
                                        )}`}
                                    >
                                        Dashboard
                                    </Link>
                                </NavigationMenuLink>
                            </NavigationMenuItem>
                        </NavigationMenuList>
                    </NavigationMenu>

                    {/* Calendar + User (Right) */}
                    <div className="flex items-center gap-4 relative">
                        {/* Static Date Display */}
                        <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground border px-3 py-1 rounded-md bg-black/5">
                            <CalendarIcon className="h-4 w-4" />
                            {today}
                        </div>

                        {/* User Icon with Dropdown */}
                        <div className="relative">
                            <User
                                className="h-6 w-6 cursor-pointer text-muted-foreground hover:text-foreground transition-colors"
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            />
                            {isDropdownOpen && (
                                <div className="absolute right-0 mt-2 w-32 bg-white border rounded-md shadow-lg z-50">
                                    <button
                                        className="w-full text-left px-4 py-2 hover:bg-gray-100"
                                        onClick={handleLogout}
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
                        <h2 className="text-xl font-semibold  align-middle">Today's Budget</h2>
                    </div>


                    {/* Budget, Spent, and Remaining on the same line */}
                    <div className="flex justify-between text-lg mb-4">
                        <div>
                            <p className="text-sm text-muted-foreground">BUDGET</p>
                            <p className="font-bold text-2xl">₱500</p>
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

                    {/* Cards Section (Weekly Budget and Savings side by side) */}
                    <div className="flex gap-4 mb-4">
                        {/* Weekly Budget Card */}
                        <div className="flex justify-between p-4 bg-gray-100 rounded-lg w-1/2">
                            <div>
                                <div className="flex items-center gap-2 mb-2">
                                    <Banknote className="h-6 w-6 text-muted-foreground" />
                                    <p className="text-sm text-muted-foreground">WEEKLY BUDGET</p>
                                </div>
                                <p className="font-bold text-3xl">₱3,500</p>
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
                            <div>
                            </div>
                        </div>
                    </div>

                    {/* Progress Section */}
                    <div className="flex justify-between text-lg mb-4">
                        <div className="flex items-center">
                            <p className="text-sm text-muted-foreground">Spent: ₱100</p>
                        </div>
                        <div className="flex items-center">
                            <p className="font-small text-sm">3% used</p>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="bg-green-200 h-2 rounded-full mb-4">
                        <div className="bg-green-500 h-full" style={{ width: "20%" }}></div>
                    </div>
                </div>

            </div>
        </>
    )
}
