import React from "react";
import { FaArrowDown } from "react-icons/fa";
 import { formatMoney } from "@/utils";

const ExpensedCard = ({ totalExpense = 0, currency = "MNT" }) => {
  return (
    <div className="flex-1 bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-[#0166FF]">
            <FaArrowDown size={10} />
          </div>
          <p className="font-semibold text-slate-800 text-sm sm:text-base">Total Expenses</p>
        </div>

        <div className="mt-4">
          <h3 className="font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight">
            -{formatMoney(totalExpense, currency)}
          </h3>
          <p className="text-xs text-slate-400 mt-1">Your Total Expense Amount</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-4 pt-3 text-xs text-slate-500">
        <span className="inline-flex items-center text-[#0166FF] font-medium bg-blue-50 px-2 py-0.5 rounded-md">
          <FaArrowDown size={8} className="mr-1" />
          Expense
        </span>
        <span>Spent this period</span>
      </div>
    </div>
  );
};

export default ExpensedCard;

