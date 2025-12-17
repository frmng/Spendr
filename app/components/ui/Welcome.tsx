import { Button } from './button';

import { useNavigate } from "react-router-dom"

export default function Welcome() {
    const navigate = useNavigate()
    return <div className="text-center mt-20">
        <h1 className="text-4xl font-bold mb-4">Welcome to Expense Tracker</h1>
        <p className="text-lg text-slate-600 mb-8">Track your expenses and manage your budget effectively.</p>
        <Button onClick={() => navigate("/login")}>Get Started</Button>
    </div>
}