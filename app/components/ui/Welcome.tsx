import { Button } from "./button";
import { Wallet, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-50 to-slate-100 px-6">
      <div className="max-w-lg text-center">

        {/* Logo */}
        <div className="flex justify-center items-center gap-2 mb-6">
          <Wallet className="h-8 w-8 text-black" />
          <span className="text-3xl font-bold">Spendr</span>
        </div>

        {/* Heading */}
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
          Take control of your <span className="text-green-600">expenses</span>
        </h1>

        {/* Subtext */}
        <p className="text-lg text-slate-600 mb-8 leading-relaxed">
          Track your daily spending, set budgets, and gain insights
          into where your money goes all in one place.
        </p>

        {/* CTA */}
        <Button
          size="lg"
          className="px-8 py-6 text-lg flex items-center gap-2 mx-auto"
          onClick={() => navigate("/login")}
        >
          Get Started
          <ArrowRight className="h-5 w-5" />
        </Button>

      </div>
    </div>
  );
}
