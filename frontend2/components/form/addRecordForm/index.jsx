import React, { useContext, useState, useEffect } from "react";
import { TransactionContext } from "@/context/TransactionContext";
import { UserContext } from "@/context/UserProvider";
import { formatMoney, getIcons, getCurrencySymbol } from "@/utils";
import { FaTimes, FaCheckCircle, FaPlus, FaTags } from "react-icons/fa";
import { toast } from "react-toastify";
import moment from "moment";
import myAxios from "@/utils/axios";

const RecordForm = ({ open, closeForm, initialData = null }) => {
  const { transactionData, setTransactionData, resetTransactionForm, addTransaction, updateTransaction, categories, changeTransactionData } =
    useContext(TransactionContext);
  const { user } = useContext(UserContext);
  const [loading, setLoading] = useState(false);
  const [localCategories, setLocalCategories] = useState(categories || []);

  useEffect(() => {
    if (categories && categories.length > 0) {
      setLocalCategories(categories);
    } else {
      myAxios
        .get(`/auth/getCategory`)
        .then((res) => {
          setLocalCategories(res.data?.data || []);
        })
        .catch(() => {});
    }
  }, [categories]);

  useEffect(() => {
    if (initialData) {
      setTransactionData({
        ...initialData,
        created_at: moment(initialData.created_at).format("YYYY-MM-DDTHH:mm"),
      });
    } else {
      resetTransactionForm();
    }
  }, [initialData]);

  const isEditMode = !!initialData;
  const currency = user?.currency_type || "MNT";
  const isIncome = transactionData.transaction_type === "INC";

  const quickAmounts = currency === "USD" || currency === "EUR" || currency === "GBP"
    ? [5, 10, 20, 50, 100, 500]
    : [10000, 20000, 50000, 100000, 500000, 1000000];

  const handleQuickAddAmount = (amountToAdd) => {
    const current = parseFloat(transactionData.amount) || 0;
    changeTransactionData("amount", (current + amountToAdd).toString());
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!transactionData.amount || Number(transactionData.amount) <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }
    if (!transactionData.name?.trim()) {
      toast.error("Please enter a name");
      return;
    }

    setLoading(true);
    // Both report the result themselves; the form stays open if saving failed.
    const saved = isEditMode ? await updateTransaction(initialData.id) : await addTransaction();
    setLoading(false);
    if (saved) closeForm();
  };

  return (
    <dialog className="modal modal-open" open={open}>
      <div className="modal-backdrop bg-black/40 backdrop-blur-sm" onClick={closeForm}></div>
      <div className="modal-box max-w-xl shadow-2xl rounded-3xl p-0 overflow-hidden relative z-10">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white ${isIncome ? "bg-emerald-500" : "bg-[#0166FF]"}`}>
              <FaPlus size={12} />
            </div>
            <h2 className="font-bold text-slate-800 text-lg">
              {isEditMode ? "Edit Record" : "Add New Record"}
            </h2>
          </div>
          <button
            onClick={closeForm}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <FaTimes size={14} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
          {/* Type Toggle */}
          <div className="flex bg-slate-100 rounded-2xl p-1 gap-1">
            <button
              type="button"
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                !isIncome
                  ? "bg-[#0166FF] text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
              onClick={() => changeTransactionData("transaction_type", "EXP")}
            >
              Expense
            </button>
            <button
              type="button"
              className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isIncome
                  ? "bg-emerald-500 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-700"
              }`}
              onClick={() => changeTransactionData("transaction_type", "INC")}
            >
              Income
            </button>
          </div>

          {/* Amount Input & Quick Chips */}
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1.5">Amount</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-base">
                {getCurrencySymbol(currency)}
              </span>
              <input
                type="number"
                name="amount"
                required
                min="0.01"
                step="any"
                value={transactionData.amount}
                onChange={(e) => changeTransactionData("amount", e.target.value)}
                className="input input-bordered w-full pl-10 pr-16 bg-[#F9FAFB] border-slate-200 text-lg font-bold focus:outline-none focus:border-[#0166FF]"
                placeholder="0.00"
              />
              {transactionData.amount > 0 && (
                <button
                  type="button"
                  onClick={() => changeTransactionData("amount", "")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-slate-600 bg-slate-200/60 px-2 py-1 rounded-md"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Quick Amount Chips */}
            <div className="flex items-center gap-1.5 mt-2.5 overflow-x-auto pb-1">
              <span className="text-[11px] font-semibold text-slate-400 mr-1 flex-shrink-0">Quick Add:</span>
              {quickAmounts.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => handleQuickAddAmount(q)}
                  className="px-2.5 py-1 bg-slate-100 hover:bg-blue-50 hover:text-[#0166FF] text-slate-600 rounded-lg text-xs font-medium transition-colors flex-shrink-0"
                >
                  +{q >= 1000 ? `${(q / 1000).toLocaleString()}k` : q}
                </button>
              ))}
            </div>
          </div>

          {/* Name & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1.5">Transaction Name</label>
              <input
                type="text"
                name="name"
                required
                maxLength={100}
                value={transactionData.name}
                onChange={(e) => changeTransactionData("name", e.target.value)}
                className="input input-bordered w-full bg-[#F9FAFB] border-slate-200 focus:outline-none focus:border-[#0166FF]"
                placeholder="e.g. Grocery, Coffee, Salary..."
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-600 block mb-1.5">Date & Time</label>
              <input
                type="datetime-local"
                name="created_at"
                value={transactionData.created_at || ""}
                onChange={(e) => changeTransactionData("created_at", e.target.value)}
                className="input input-bordered w-full bg-[#F9FAFB] border-slate-200 focus:outline-none focus:border-[#0166FF]"
              />
            </div>
          </div>

          {/* Category Dropdown & Quick Badges */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-slate-600">Category</label>
            </div>
            <select
              name="category_id"
              value={transactionData.category_id || ""}
              onChange={(e) => changeTransactionData("category_id", e.target.value)}
              className="select select-bordered w-full bg-[#F9FAFB] border-slate-200 focus:outline-none focus:border-[#0166FF]"
            >
              <option value="">Select a category</option>
              {localCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            {/* Quick Category Icons */}
            <div className="flex flex-wrap gap-1.5 mt-2.5 max-h-24 overflow-y-auto">
              {localCategories.slice(0, 10).map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    changeTransactionData("category_id", cat.id);
                    if (!transactionData.name) {
                      changeTransactionData("name", cat.name);
                    }
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs flex items-center gap-1.5 transition-all ${
                    transactionData.category_id === cat.id
                      ? "ring-2 ring-[#0166FF] font-semibold text-white"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                  }`}
                  style={transactionData.category_id === cat.id ? { backgroundColor: cat.category_color || "#0166FF" } : {}}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: cat.category_color || "#0166FF" }}></span>
                  <span>{cat.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Note */}
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1.5">Note (optional)</label>
            <textarea
              name="description"
              rows="2"
              value={transactionData.description || ""}
              onChange={(e) => changeTransactionData("description", e.target.value)}
              placeholder="Additional details or context..."
              className="textarea textarea-bordered w-full bg-[#F9FAFB] border-slate-200 focus:outline-none focus:border-[#0166FF]"
            ></textarea>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className={`btn w-full rounded-2xl text-white border-none font-semibold text-sm transition-all shadow-lg ${
              isIncome
                ? "bg-emerald-500 hover:bg-emerald-600 shadow-emerald-500/25"
                : "bg-[#0166FF] hover:bg-blue-700 shadow-blue-500/25"
            }`}
          >
            {loading ? (
              <span className="loading loading-spinner loading-sm"></span>
            ) : (
              <>
                <FaCheckCircle size={14} />
                <span>{isEditMode ? "Save Changes" : isIncome ? "Add Income Record" : "Add Expense Record"}</span>
              </>
            )}
          </button>
        </form>
      </div>
    </dialog>
  );
};

export default RecordForm;


