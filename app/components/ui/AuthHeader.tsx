import { Wallet } from "lucide-react";

export default function AuthHeader() {
  return (
    <div className="flex flex-col items-center mb-6">
      <div className="flex items-center gap-2 font-bold text-3xl">
        <img src="/spendr_logo.png" alt="Spendr Logo" className="h-8 w-8" />
        Spendr
      </div>
    </div>
  );
}
