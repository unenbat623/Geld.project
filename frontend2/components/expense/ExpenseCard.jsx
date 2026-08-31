import React, { useContext, useMemo } from "react";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import { TransactionContext } from "@/context/TransactionContext";
import { UserContext } from "@/context/UserProvider";
import { formatMoney } from "@/utils";
import moment from "moment";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

const barOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "top",
      align: "end",
      labels: {
        boxWidth: 12,
        usePointStyle: true,
        pointStyle: "circle",
      },
    },
  },
  scales: {
    y: {
      beginAtZero: true,
      grid: {
        color: "#F3F4F6",
      },
    },
    x: {
      grid: {
        display: false,
      },
    },
  },
};

const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
  },
  cutout: "70%",
};

const ExpenseCards = () => {
  const { transactions, breakdown, totals } = useContext(TransactionContext);
  const { user } = useContext(UserContext);
  const currency = user?.currency_type || totals.currency || "MNT";

  // Build monthly comparison data (last 6 months)
  const barChartData = useMemo(() => {
    const months = [];
    const incomeData = [];
    const expenseData = [];

    for (let i = 5; i >= 0; i--) {
      const monthMoment = moment().subtract(i, "months");
      const monthKey = monthMoment.format("YYYY-MM");
      const monthLabel = monthMoment.format("MMM");
      months.push(monthLabel);

      let monthInc = 0;
      let monthExp = 0;

      transactions.forEach((tx) => {
        if (moment(tx.created_at).format("YYYY-MM") === monthKey) {
          if (tx.transaction_type === "INC") monthInc += Number(tx.amount);
          if (tx.transaction_type === "EXP") monthExp += Number(tx.amount);
        }
      });

      incomeData.push(monthInc);
      expenseData.push(monthExp);
    }

    return {
      labels: months,
      datasets: [
        {
          label: "Income",
          data: incomeData,
          backgroundColor: "#22C55E",
          borderRadius: 6,
        },
        {
          label: "Expense",
          data: expenseData,
          backgroundColor: "#EF4444",
          borderRadius: 6,
        },
      ],
    };
  }, [transactions]);

  // Build doughnut category breakdown data
  const doughnutChartData = useMemo(() => {
    if (!breakdown || breakdown.length === 0) {
      return {
        labels: ["No expenses"],
        datasets: [
          {
            data: [1],
            backgroundColor: ["#E2E8F0"],
          },
        ],
      };
    }

    return {
      labels: breakdown.map((b) => b.name),
      datasets: [
        {
          data: breakdown.map((b) => b.total),
          backgroundColor: breakdown.map(
            (b) => b.color || "#0166FF"
          ),
          borderWidth: 2,
          borderColor: "#FFFFFF",
        },
      ],
    };
  }, [breakdown]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full">
      {/* Left: Income - Expense Bar Chart */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col justify-between">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h2 className="font-bold text-slate-800 text-base sm:text-lg">Income & Expense</h2>
          <span className="text-xs text-slate-400">Last 6 Months</span>
        </div>
        <div className="w-full h-64 sm:h-72">
          <Bar options={barOptions} data={barChartData} />
        </div>
      </div>

      {/* Right: Category Breakdown Doughnut Chart */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col justify-between">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h2 className="font-bold text-slate-800 text-base sm:text-lg">Expenses by Category</h2>
          <span className="text-xs text-slate-400 font-medium">
            Total: {formatMoney(totals.totalExpense, currency)}
          </span>
        </div>

        {breakdown.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 sm:h-72 text-slate-400 text-sm">
            <div className="w-24 h-24 mb-3">
              <Doughnut data={doughnutChartData} options={doughnutOptions} />
            </div>
            <p>No expense records to display</p>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center gap-6 h-full">
            <div className="w-44 h-44 sm:w-52 sm:h-52 relative flex-shrink-0 flex items-center justify-center">
              <Doughnut data={doughnutChartData} options={doughnutOptions} />
              <div className="absolute flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xs text-slate-400 uppercase font-semibold">Total</span>
                <span className="text-sm font-bold text-slate-800">
                  {formatMoney(totals.totalExpense, currency)}
                </span>
              </div>
            </div>

            <div className="flex-1 w-full max-h-56 overflow-y-auto space-y-2.5 pr-2">
              {breakdown.map((item, index) => (
                <div key={index} className="flex items-center justify-between text-xs sm:text-sm">
                  <div className="flex items-center gap-2 truncate">
                    <span
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: item.color || "#0166FF" }}
                    ></span>
                    <span className="font-medium text-slate-700 truncate">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-3 font-semibold text-slate-900">
                    <span>{formatMoney(item.total, currency)}</span>
                    <span className="text-xs font-normal text-slate-400 w-10 text-right">
                      {item.percentage}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ExpenseCards;

