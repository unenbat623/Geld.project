import React, { useContext } from "react";
import { TransactionContext } from "@/context/TransactionContext";
import { UserContext } from "@/context/UserProvider";
import { formatMoney } from "@/utils";
import { FaPiggyBank, FaFire, FaChartLine, FaLightbulb, FaShieldAlt } from "react-icons/fa";

export const FinancialInsights = () => {
  const { totals, transactions, breakdown } = useContext(TransactionContext);
  const { user } = useContext(UserContext);
  const currency = user?.currency_type || totals.currency || "MNT";

  // Calculate Savings Rate = (Income - Expense) / Income * 100
  const income = totals.totalIncome || 0;
  const expense = totals.totalExpense || 0;
  
  let savingsRate = 0;
  if (income > 0) {
    savingsRate = Math.max(0, Math.round(((income - expense) / income) * 100));
  }

  const monthAgo = Date.now() - 30 * 86_400_000;
  const recentExpense = transactions
    .filter((tx) => tx.transaction_type === "EXP" && Date.parse(tx.created_at) >= monthAgo)
    .reduce((sum, tx) => sum + Number(tx.amount), 0);
  const dailyAverage = Math.round(recentExpense / 30);

  // Top spending category
  const topCategory = breakdown && breakdown.length > 0 ? breakdown[0] : null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Savings Rate & Health */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <FaPiggyBank size={16} />
                </div>
                <h3 className="font-bold text-slate-800 text-sm">Хуримтлалын хувь</h3>
              </div>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                savingsRate >= 30 ? "bg-emerald-50 text-emerald-600" : savingsRate > 0 ? "bg-amber-50 text-amber-600" : "bg-slate-100 text-slate-500"
              }`}>
                {savingsRate >= 30 ? "Маш сайн" : savingsRate > 0 ? "Дунд зэрэг" : "Хуримтлуулж эхлээрэй"}
              </span>
            </div>

            <div className="mt-4">
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-3xl font-extrabold text-slate-900">{savingsRate}%</span>
                <span className="text-xs text-slate-400 font-medium">Зорилт: 30%+</span>
              </div>
              
              {/* Progress bar */}
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    savingsRate >= 30 ? "bg-emerald-500" : savingsRate > 15 ? "bg-amber-500" : "bg-[#0166FF]"
                  }`}
                  style={{ width: `${Math.min(100, Math.max(savingsRate, 5))}%` }}
                ></div>
              </div>
            </div>
          </div>

          <p className="text-xs text-slate-400 mt-4">
            {savingsRate >= 30
              ? "🎉 Маш сайн! Орлогынхоо 30%-иас дээшийг хуримтлуулж байна."
              : "💡 Зөвлөгөө: Сарын орлогынхоо 20–30%-ийг хуримтлуулж үзээрэй."}
          </p>
        </div>

        {/* Card 2: Daily Burn Rate & Budget */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center">
                  <FaFire size={16} />
                </div>
                <h3 className="font-bold text-slate-800 text-sm">Өдрийн дундаж зарлага</h3>
              </div>
              <span className="text-xs text-slate-400">Сүүлийн 30 хоног</span>
            </div>

            <div className="mt-4">
              <h4 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                {formatMoney(dailyAverage, currency)}
              </h4>
              <p className="text-xs text-slate-400 mt-1">Өдөрт дунджаар зарцуулсан</p>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-50 flex items-center gap-2 text-xs text-slate-500">
            <FaShieldAlt className="text-[#0166FF]" />
            <span>Сүүлийн 30 хоногийн зарлагаас тооцов</span>
          </div>
        </div>

        {/* Card 3: Top Category Spender */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-[#0166FF] flex items-center justify-center">
                  <FaChartLine size={16} />
                </div>
                <h3 className="font-bold text-slate-800 text-sm">Хамгийн их зарлагатай ангилал</h3>
              </div>
            </div>

            <div className="mt-4">
              {topCategory ? (
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: topCategory.color || "#0166FF" }}
                    ></span>
                    <h4 className="text-lg font-bold text-slate-800">{topCategory.name}</h4>
                  </div>
                  <p className="text-2xl font-extrabold text-slate-900">
                    {formatMoney(topCategory.total, currency)}
                  </p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Нийт зарлагын <strong className="text-slate-700">{topCategory.percentage}%</strong>
                  </p>
                </div>
              ) : (
                <div className="py-2 text-slate-400 text-sm">
                  <p>Зарлага бүртгээгүй байна</p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-50 flex items-center gap-2 text-xs text-slate-500">
            <FaLightbulb className="text-amber-500" />
            <span>Хэмнэх боломжтой эсэхийг эндээс хараарай</span>
          </div>
        </div>

      </div>
    </div>
  );
};

export default FinancialInsights;
