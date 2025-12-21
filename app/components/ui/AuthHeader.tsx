import { Wallet } from "lucide-react";

export default function AuthHeader() {
  return (
    <div className="flex flex-col items-center mb-6">
      <div className="flex items-center gap-2 font-bold text-3xl">
        <Wallet className="h-7 w-7 text-black" />
        Spendr
      </div>
    </div>
  );
}
