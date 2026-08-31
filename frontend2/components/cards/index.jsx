import React, { useContext } from "react";
import IncomeCard from "./IncomeCard";
import ExpensedCard from "./Expensed";
import { UserContext } from "@/context/UserProvider";
import { TransactionContext } from "@/context/TransactionContext";
import { formatMoney } from "@/utils";
import { FaWallet, FaWifi } from "react-icons/fa";

export const GeldCard = () => {
  const { user } = useContext(UserContext);
  const { totals } = useContext(TransactionContext);

  const currency = user?.currency_type || totals.currency || "MNT";
  const balance = totals.netBalance;

  return (
    <div className="flex-1 min-h-[200px] bg-gradient-to-tr from-[#0166FF] via-[#0152cc] to-[#003da6] rounded-3xl p-6 text-white shadow-lg flex flex-col justify-between relative overflow-hidden">
      {/* Background shapes */}
      <div className="absolute -right-8 -bottom-8 w-44 h-44 rounded-full bg-white/10 blur-xl pointer-events-none"></div>
      <div className="absolute -left-8 -top-8 w-36 h-36 rounded-full bg-white/10 blur-lg pointer-events-none"></div>

      {/* Top row: Logo & NFC icon */}
      <div className="flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
            <FaWallet size={14} className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-wider">Geld</span>
        </div>
        <FaWifi className="rotate-90 text-white/70" size={18} />
      </div>

      {/* Chip visual */}
      <div className="w-10 h-7 rounded-md bg-amber-400/80 border border-amber-300/60 my-2 relative z-10 flex items-center justify-center">
        <div className="w-6 h-4 border border-amber-600/40 rounded-xs"></div>
      </div>

      {/* Bottom row: Balance & Cardholder Name */}
      <div className="relative z-10 flex items-end justify-between">
        <div>
          <p className="text-xs text-blue-200/80 font-medium uppercase tracking-wider mb-0.5">Total Balance</p>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            {formatMoney(balance, currency)}
          </h2>
        </div>
        <div className="text-right">
          <p className="text-xs text-blue-200/80 font-medium uppercase tracking-wider mb-0.5">Cardholder</p>
          <p className="text-sm font-semibold truncate max-w-[120px] sm:max-w-[150px]">
            {user?.name || "User"}
          </p>
        </div>
      </div>
    </div>
  );
};

const TopCards = () => {
  const { totals } = useContext(TransactionContext);
  const { user } = useContext(UserContext);
  const currency = user?.currency_type || totals.currency || "MNT";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
      <GeldCard />
      <IncomeCard totalIncome={totals.totalIncome} currency={currency} />
      <ExpensedCard totalExpense={totals.totalExpense} currency={currency} />
    </div>
  );
};

export default TopCards;

