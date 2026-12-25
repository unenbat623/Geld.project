import React, { useContext, useState, useMemo, useEffect } from "react";
import { TransactionContext } from "@/context/TransactionContext";
import { UserContext } from "@/context/UserProvider";
import Record from "@/components/record";
import { formatMoney } from "@/utils";
import { FaSearch, FaFilter, FaTimes, FaFileCsv, FaPlus, FaCalendarAlt, FaArrowUp, FaArrowDown } from "react-icons/fa";
import moment from "moment";
import { toast } from "react-toastify";

const RecordInfo = () => {
  const { transactions, categories, filters, setFilters, loading, setIsAddCategoryOpen, setIsAddRecordOpen } =
    useContext(TransactionContext);
  const { user } = useContext(UserContext);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [datePreset, setDatePreset] = useState("all");

  const currency = user?.currency_type || "MNT";

  // The dashboard shares this list, so leave it unfiltered.
  useEffect(
    () => () => setFilters((prev) => ({ ...prev, type: "ALL", categoryId: "all", search: "" })),
    []
  );

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  // Client-side date preset filtering
  const filteredTransactions = useMemo(() => {
    if (datePreset === "all") return transactions;

    const now = moment();
    return transactions.filter((tx) => {
      const txDate = moment(tx.created_at);
      if (datePreset === "today") {
        return txDate.isSame(now, "day");
      }
      if (datePreset === "week") {
        return txDate.isSame(now, "week");
      }
      if (datePreset === "month") {
        return txDate.isSame(now, "month");
      }
      if (datePreset === "year") {
        return txDate.isSame(now, "year");
      }
      return true;
    });
  }, [transactions, datePreset]);

  // Compute summary for currently filtered records
  const { filteredIncome, filteredExpense } = useMemo(() => {
    let inc = 0;
    let exp = 0;
    filteredTransactions.forEach((tx) => {
      if (tx.transaction_type === "INC") inc += Number(tx.amount);
      if (tx.transaction_type === "EXP") exp += Number(tx.amount);
    });
    return { filteredIncome: inc, filteredExpense: exp };
  }, [filteredTransactions]);

  // Export to CSV
  const handleExportCSV = () => {
    if (filteredTransactions.length === 0) {
      toast.info("No records to export.");
      return;
    }

    const headers = ["ID", "Name", "Type", "Amount", "Currency", "Category", "Description", "Date"];
    const rows = filteredTransactions.map((tx) => [
      `"${tx.id}"`,
      `"${(tx.name || "").replace(/"/g, '""')}"`,
      tx.transaction_type === "INC" ? "Income" : "Expense",
      tx.amount,
      currency,
      `"${(tx.category_name || "General").replace(/"/g, '""')}"`,
      `"${(tx.description || "").replace(/"/g, '""')}"`,
      `"${moment(tx.created_at).format("YYYY-MM-DD HH:mm:ss")}"`,
    ]);

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    // A Blob, because a data: URL is cut off at the first "#"; the BOM makes Excel read Cyrillic.
    const url = URL.createObjectURL(new Blob([csvContent], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Geld_Transactions_${moment().format("YYYY-MM-DD")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success("CSV file downloaded successfully!");
  };

  // Called as a function, not rendered as a component: a component defined here would be
  // remounted on every keystroke and the search box would lose focus.
  const filterPanel = (id) => (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider block mb-2">Search</label>
        <div className="relative">
          <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
          <input
            type="text"
            placeholder="Search name, note..."
            value={filters.search}
            onChange={(e) => handleFilterChange("search", e.target.value)}
            className="input input-bordered w-full pl-9 bg-white border-slate-200 text-sm focus:outline-none focus:border-[#0166FF]"
          />
        </div>
      </div>

      {/* Type */}
      <div>
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider block mb-2">Type</label>
        <div className="flex flex-col gap-2">
          {["ALL", "INC", "EXP"].map((type) => (
            <label key={type} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name={`type-${id}`}
                className="radio radio-sm radio-primary"
                checked={filters.type === type}
                onChange={() => handleFilterChange("type", type)}
              />
              <span className="text-sm text-slate-700">
                {type === "ALL" ? "All Types" : type === "INC" ? "Income only (+)" : "Expense only (-)"}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Date Range Presets */}
      <div>
        <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider block mb-2">Date Range</label>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { id: "all", label: "All Time" },
            { id: "today", label: "Today" },
            { id: "week", label: "This Week" },
            { id: "month", label: "This Month" },
            { id: "year", label: "This Year" },
          ].map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => setDatePreset(preset.id)}
              className={`px-3 py-1.5 text-xs rounded-xl font-medium transition-colors ${
                datePreset === preset.id
                  ? "bg-[#0166FF] text-white"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-600"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Category</label>
          <button
            onClick={() => setIsAddCategoryOpen(true)}
            className="text-[11px] font-semibold text-[#0166FF] hover:underline flex items-center gap-1"
          >
            <FaPlus size={8} /> Add
          </button>
        </div>
        <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="radio"
              name={`category-${id}`}
              className="radio radio-sm radio-primary"
              checked={filters.categoryId === "all"}
              onChange={() => handleFilterChange("categoryId", "all")}
            />
            <span className="text-sm text-slate-700">All categories</span>
          </label>
          {categories.map((cat) => (
            <label key={cat.id} className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name={`category-${id}`}
                className="radio radio-sm radio-primary"
                checked={filters.categoryId === cat.id}
                onChange={() => handleFilterChange("categoryId", cat.id)}
              />
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: cat.category_color || "#0166FF" }}
              ></span>
              <span className="text-sm text-slate-700 truncate">{cat.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Reset */}
      {(filters.type !== "ALL" || filters.categoryId !== "all" || filters.search || datePreset !== "all") && (
        <button
          onClick={() => {
            setFilters((prev) => ({ ...prev, type: "ALL", categoryId: "all", search: "" }));
            setDatePreset("all");
          }}
          className="btn btn-ghost btn-sm w-full text-slate-500 hover:text-red-500 border border-slate-200 rounded-xl"
        >
          <FaTimes size={12} />
          Reset Filters
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header & Quick Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">History</span>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">Records & Statements</h1>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="btn btn-sm sm:btn-md bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl font-medium shadow-xs gap-2"
            title="Download CSV report"
          >
            <FaFileCsv size={16} className="text-emerald-600" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={() => setIsAddRecordOpen(true)}
            className="btn btn-sm sm:btn-md bg-[#0166FF] hover:bg-blue-700 border-none text-white rounded-xl font-medium shadow-sm gap-2"
          >
            <FaPlus size={12} />
            <span>Add Record</span>
          </button>

          <button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className="lg:hidden btn btn-sm sm:btn-md bg-white border border-slate-200 text-slate-600 rounded-xl"
          >
            <FaFilter size={13} />
          </button>
        </div>
      </div>

      {/* Summary Stat Pills Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-green-50 text-green-600 flex items-center justify-center">
            <FaArrowUp size={12} />
          </div>
          <div>
            <p className="text-[11px] text-slate-400 font-semibold uppercase">Filtered Income</p>
            <p className="text-sm sm:text-base font-bold text-green-600">
              +{formatMoney(filteredIncome, currency)}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-red-50 text-red-500 flex items-center justify-center">
            <FaArrowDown size={12} />
          </div>
          <div>
            <p className="text-[11px] text-slate-400 font-semibold uppercase">Filtered Expense</p>
            <p className="text-sm sm:text-base font-bold text-red-500">
              -{formatMoney(filteredExpense, currency)}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-3 col-span-2 sm:col-span-1">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-[#0166FF] flex items-center justify-center">
            <FaCalendarAlt size={12} />
          </div>
          <div>
            <p className="text-[11px] text-slate-400 font-semibold uppercase">Showing Records</p>
            <p className="text-sm sm:text-base font-bold text-slate-800">
              {filteredTransactions.length} of {transactions.length} items
            </p>
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      {showMobileFilters && (
        <div className="lg:hidden bg-white rounded-2xl border border-slate-200 p-5 mb-6 shadow-sm">
          {filterPanel("mobile")}
        </div>
      )}

      <div className="flex gap-6">
        {/* Desktop Sidebar Filter */}
        <div className="hidden lg:block w-64 flex-shrink-0">
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm sticky top-24">
            <h3 className="font-bold text-slate-800 mb-5 flex items-center gap-2">
              <FaFilter size={13} className="text-[#0166FF]" />
              Filters
            </h3>
            {filterPanel("desktop")}
          </div>
        </div>

        {/* Main Transaction List */}
        <div className="flex-1 min-w-0">
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
              <h2 className="font-bold text-slate-800">
                Transaction History
              </h2>
              {datePreset !== "all" && (
                <span className="text-xs font-semibold bg-blue-50 text-[#0166FF] px-2.5 py-1 rounded-full">
                  Filter: {datePreset.toUpperCase()}
                </span>
              )}
            </div>

            <div className="divide-y divide-slate-50 px-2 py-2">
              {loading ? (
                <div className="py-16 flex justify-center">
                  <span className="loading loading-spinner loading-md text-[#0166FF]"></span>
                </div>
              ) : filteredTransactions.length === 0 ? (
                <div className="text-center py-16 text-slate-400 text-sm">
                  <p className="text-3xl mb-3">🔍</p>
                  <p className="font-medium">No transactions match your criteria</p>
                  <p className="text-xs mt-1">Try adjusting your search or date filters</p>
                </div>
              ) : (
                filteredTransactions.map((transaction) => (
                  <Record key={transaction.id} transaction={transaction} showActions />
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecordInfo;


