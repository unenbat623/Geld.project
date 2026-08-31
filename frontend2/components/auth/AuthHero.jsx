import React from "react";
import { FaWallet, FaWifi, FaArrowUp, FaArrowDown, FaCheck } from "react-icons/fa";

export const AuthHero = ({ title, subtitle }) => {
  return (
    <div className="hidden lg:flex flex-1 relative bg-gradient-to-br from-[#0F172A] via-[#034ab8] to-[#0166FF] items-center justify-center p-12 overflow-hidden select-none min-h-screen">
      {/* Dynamic ambient lighting bubbles */}
      <div className="absolute w-[500px] h-[500px] bg-blue-400/20 rounded-full blur-3xl -top-24 -right-24 pointer-events-none animate-pulse"></div>
      <div className="absolute w-[400px] h-[400px] bg-indigo-500/20 rounded-full blur-3xl -bottom-20 -left-20 pointer-events-none"></div>
      
      {/* Background dot grid effect */}
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      ></div>

      <div className="relative z-10 max-w-lg w-full flex flex-col items-center">
        {/* Floating 3D-effect Glass Geld Card */}
        <div className="w-full max-w-sm rounded-3xl bg-gradient-to-tr from-white/20 via-white/10 to-white/5 backdrop-blur-xl border border-white/30 p-6 shadow-2xl text-white transform -rotate-2 hover:rotate-0 transition-transform duration-500 relative">
          
          {/* Top row */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                <FaWallet size={16} />
              </div>
              <span className="font-extrabold text-lg tracking-wider">Geld</span>
            </div>
            <FaWifi className="rotate-90 text-white/70" size={20} />
          </div>

          {/* Chip */}
          <div className="w-11 h-8 rounded-lg bg-gradient-to-r from-amber-300 to-amber-400 border border-amber-200/60 shadow-inner mb-6 flex items-center justify-center">
            <div className="w-6 h-4 border border-amber-600/30 rounded-xs"></div>
          </div>

          {/* Card Info */}
          <div className="flex justify-between items-end">
            <div>
              <p className="text-[11px] uppercase tracking-widest text-blue-200/80 font-medium mb-1">Total Balance</p>
              <h3 className="text-3xl font-extrabold tracking-tight">₮ 12,450,000</h3>
            </div>
            <div className="text-right">
              <p className="text-[10px] uppercase tracking-widest text-blue-200/80 font-medium">Valid Thru</p>
              <p className="text-xs font-semibold">12/28</p>
            </div>
          </div>

          {/* Floating Pill 1: Income */}
          <div className="absolute -top-5 -right-6 bg-white/95 backdrop-blur-md text-slate-800 px-4 py-2.5 rounded-2xl shadow-xl border border-white/60 flex items-center gap-3 animate-bounce" style={{ animationDuration: "4s" }}>
            <div className="w-7 h-7 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
              <FaArrowUp size={12} />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-semibold uppercase">Salary Deposit</p>
              <p className="text-xs font-bold text-emerald-600">+₮ 3,500,000</p>
            </div>
          </div>

          {/* Floating Pill 2: Expense */}
          <div className="absolute -bottom-5 -left-6 bg-white/95 backdrop-blur-md text-slate-800 px-4 py-2.5 rounded-2xl shadow-xl border border-white/60 flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-rose-100 flex items-center justify-center text-rose-500">
              <FaArrowDown size={12} />
            </div>
            <div>
              <p className="text-[10px] text-slate-400 font-semibold uppercase">Shopping & Food</p>
              <p className="text-xs font-bold text-slate-800">-₮ 125,000</p>
            </div>
          </div>
        </div>

        {/* Text Section */}
        <div className="mt-14 text-center">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mb-3">
            {title || "Smart Financial Tracking"}
          </h2>
          <p className="text-blue-100/80 text-sm leading-relaxed max-w-sm mx-auto">
            {subtitle || "Track daily expenses, set category budgets, and understand your financial health with interactive analytics."}
          </p>

          {/* Feature Badges */}
          <div className="flex items-center justify-center gap-3 mt-6 text-xs text-blue-200 flex-wrap">
            <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm">
              <FaCheck size={10} className="text-emerald-400" /> Real-time tracking
            </span>
            <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm">
              <FaCheck size={10} className="text-emerald-400" /> Multi-currency
            </span>
            <span className="flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-full backdrop-blur-sm">
              <FaCheck size={10} className="text-emerald-400" /> Visual Analytics
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthHero;
