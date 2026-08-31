import React from "react";
import { FaArrowUp } from "react-icons/fa";
import { formatMoney } from "@/utils";

const IncomeCard = ({ totalIncome = 0, currency = "MNT" }) => {
  return (
    <div className="flex-1 bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
          <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-600">
            <FaArrowUp size={10} />
          </div>
          <p className="font-semibold text-slate-800 text-sm sm:text-base">Total Income</p>
        </div>

        <div className="mt-4">
          <h3 className="font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight">
            {formatMoney(totalIncome, currency)}
          </h3>
          <p className="text-xs text-slate-400 mt-1">Your Total Income Amount</p>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-4 pt-3 text-xs text-slate-500">
        <span className="inline-flex items-center text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded-md">
          <FaArrowUp size={8} className="mr-1" />
          Income
        </span>
        <span>Earned this period</span>
      </div>
    </div>
  );
};

export default IncomeCard;

