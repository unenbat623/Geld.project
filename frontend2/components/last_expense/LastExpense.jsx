import React, { useContext } from "react";
import Record from "../record";
import { TransactionContext } from "@/context/TransactionContext";
import { useRouter } from "next/router";

const BottomSection = () => {
  const { transactions } = useContext(TransactionContext);
  const router = useRouter();

  const recent = transactions.slice(0, 8);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 mb-10">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-bold text-slate-800 text-base sm:text-lg">Recent Transactions</h2>
          <button
            onClick={() => router.push("/record")}
            className="text-xs font-semibold text-[#0166FF] hover:underline"
          >
            View All →
          </button>
        </div>

        {/* Transaction List */}
        <div className="divide-y divide-slate-50 px-2 py-2">
          {recent.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              <p className="text-2xl mb-2">💳</p>
              <p>No transactions yet</p>
              <p className="text-xs mt-1">Add your first record using the "+ Record" button above</p>
            </div>
          ) : (
            recent.map((transaction) => (
              <Record key={transaction.id} transaction={transaction} showActions />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default BottomSection;

