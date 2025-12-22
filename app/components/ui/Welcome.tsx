import { Button } from "./button";
import { ArrowRight, Wallet, Calendar, ChartPie } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Welcome() {
  const navigate = useNavigate();

  return (
    <div className="bg-white text-slate-800">

      {/* ===== Hero Section ===== */}
      <section className="min-h-screen flex flex-col items-center justify-center text-center px-6 py-20 bg-gradient-to-b from-white to-slate-50">
        <div className="max-w-xl space-y-6">
          <div className="flex justify-center items-center gap-3">
            <img src="/spendr_logo.png" alt="Spendr Logo" className="h-12 w-12" />
            <span className="text-4xl font-extrabold">Spendr</span>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold leading-tight">
            Take control of your <span className="text-green-600">Expenses</span>
          </h1>

          <p className="text-lg text-slate-600">
            A neat, simple way to track expenses, set budgets, and discover smarter spending habits.
          </p>

          <div className="flex justify-center">
            <Button
              size="lg"
              className="px-8 py-4 bg-black text-white hover:bg-gray-900 rounded-2x shadow-md"
              onClick={() => navigate("/login")}
            >
              Get Started
              <ArrowRight className="h-5 w-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* ===== Features ===== */}
      <section className="py-16 px-6 bg-white">
        <div className="max-w-4xl mx-auto text-center mb-12">
          <h2 className="text-3xl font-bold">Why Choose Spendr?</h2>
          <p className="text-slate-600 mt-2">
            Simple, smart, and secure — everything you need to manage your finances in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 max-w-5xl mx-auto">
          <div className="p-6 rounded-xl border border-slate-100 shadow-sm hover:shadow-lg transition text-center">
            <Wallet className="h-10 w-10 text-black mx-auto" />
            <h3 className="mt-4 text-xl font-semibold">Expense Tracking</h3>
            <p className="mt-2 text-slate-600">
              See where your money goes — daily, weekly, and monthly.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-slate-100 shadow-sm hover:shadow-lg transition text-center">
            <Calendar className="h-10 w-10 text-black mx-auto" />
            <h3 className="mt-4 text-xl font-semibold">Budget Planning</h3>
            <p className="mt-2 text-slate-600">
              Set clear budgets and stay on track without stress.
            </p>
          </div>

          <div className="p-6 rounded-xl border border-slate-100 shadow-sm hover:shadow-lg transition text-center">
            <ChartPie className="h-10 w-10 text-black mx-auto" />
            <h3 className="mt-4 text-xl font-semibold">Insightful Reports</h3>
            <p className="mt-2 text-slate-600">
              View visual charts to understand your spending trends.
            </p>
          </div>
        </div>
      </section>


      {/* ===== Social Proof ===== */}
      <section className="py-16 px-6">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <h2 className="text-3xl font-bold">Loved by Users</h2>
          <p className="text-slate-600">
            Join thousands who use Spendr to take charge of their financial future.
          </p>
          <div className="flex justify-center gap-4">
            <span className="px-4 py-2 bg-slate-100 rounded-full text-sm">⭐ 5.0 User Rating</span>
            <span className="px-4 py-2 bg-slate-100 rounded-full text-sm">💬 Real Testimonials</span>
          </div>
        </div>
      </section>

      {/* ===== Final CTA ===== */}
      <section className="py-20 px-6 bg-slate-50 text-center">
        <h2 className="text-3xl font-bold mb-6">Start Your Financial Journey Today</h2>
        <div className="flex justify-center">
          <Button
            size="lg"
            className="px-8 py-4 bg-black text-white hover:bg-gray-900 rounded-2x shadow-md"
            onClick={() => navigate("/login")}
          >
            Get Started
            <ArrowRight className="h-5 w-5 ml-2" />
          </Button>
        </div>
      </section>

      {/* ===== Footer ===== */}
      <footer className="py-8 text-center text-slate-500 text-sm">
        © {new Date().getFullYear()} Spendr • <a href="/privacy" className="underline">Privacy Policy</a> | <a href="/terms" className="underline">Terms</a>
      </footer>
    </div>
  );
}
