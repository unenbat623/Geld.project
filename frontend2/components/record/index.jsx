import React, { useContext } from "react";
import { getCurrencySymbol, getIcons, formatMoney, formatDate } from "@/utils";
import { TransactionContext } from "@/context/TransactionContext";
import { FaTrash, FaEdit } from "react-icons/fa";
import { UserContext } from "@/context/UserProvider";

const Record = ({ transaction, showActions = false }) => {
  const { deleteTransaction, setIsEditRecordOpen, setEditingTransaction } = useContext(TransactionContext);
  const { user } = useContext(UserContext);
  const currency = user?.currency_type || "MNT";

  const handleEdit = () => {
    setEditingTransaction(transaction);
    setIsEditRecordOpen(true);
  };

  const handleDelete = async () => {
    if (window.confirm("Энэ гүйлгээг устгах уу?")) {
      await deleteTransaction(transaction.id);
    }
  };

  const isIncome = transaction.transaction_type === "INC";

  return (
    <div className="flex justify-between items-center py-3 px-4 rounded-2xl hover:bg-slate-50 transition-colors group">
      <div className="flex items-center gap-3 min-w-0">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${transaction.category_color || (isIncome ? "#22C55E" : "#EF4444")}20` }}
        >
          <span style={{ color: transaction.category_color || (isIncome ? "#22C55E" : "#EF4444") }}>
            {getIcons(transaction?.iconname, transaction.category_color || (isIncome ? "#22C55E" : "#EF4444"))}
          </span>
        </div>

        <div className="min-w-0">
          <h2 className="font-semibold text-slate-800 text-sm truncate">{transaction?.name}</h2>
          <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2 mt-0.5">
            {transaction.category_name && (
              <span className="text-xs text-slate-400 truncate">{transaction.category_name}</span>
            )}
            <span className="text-xs text-slate-300 hidden sm:block">•</span>
            <span className="text-xs text-slate-400 whitespace-nowrap">{formatDate(transaction?.created_at)}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 flex-shrink-0">
        <span
          className={`font-bold text-sm ${isIncome ? "text-green-600" : "text-red-500"}`}
        >
          {isIncome ? "+" : "-"}
          {formatMoney(transaction.amount, currency)}
        </span>

        {showActions && (
          <div className="lg:opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center gap-1">
            <button
              onClick={handleEdit}
              className="p-1.5 text-slate-400 hover:text-[#0166FF] rounded-lg hover:bg-blue-50 transition-colors"
              title="Засах" aria-label="Засах"
            >
              <FaEdit size={12} />
            </button>
            <button
              onClick={handleDelete}
              className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
              title="Устгах" aria-label="Устгах"
            >
              <FaTrash size={12} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Record;

