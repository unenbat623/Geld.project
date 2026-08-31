import { useContext, useEffect } from "react";
import { useRouter } from "next/router";
import Navbar from "@/components/navbar";
import Cards from "@/components/cards";
import FinancialInsights from "@/components/insights/FinancialInsights";
import Expense from "@/components/expense";
import LastExpensed from "@/components/last_expense";
import { UserContext } from "@/context/UserProvider";

export default function Home() {
  const router = useRouter();
  const { user } = useContext(UserContext);

  useEffect(() => {
    if (!user) {
      router.push("/login");
    }
  }, [user]);

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <span className="loading loading-spinner loading-lg text-[#0166FF]"></span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <Navbar />
      <main className="pb-10">
        <Cards />
        <FinancialInsights />
        <Expense />
        <LastExpensed />
      </main>
    </div>
  );
}


