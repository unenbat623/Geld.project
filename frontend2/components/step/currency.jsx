import React, { useContext } from "react";
import { StepContext } from "@/context/stepContext";
import { FaMoneyBillWave, FaWallet } from "react-icons/fa";

const Currency = () => {
  const { stepData, changeStepData, changeStep } = useContext(StepContext);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-lg bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col items-center text-center">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-[#0166FF] flex items-center justify-center text-white">
            <FaWallet size={16} />
          </div>
          <span className="font-bold text-xl text-slate-800">Geld</span>
        </div>

        {/* Stepper */}
        <ul className="steps w-full max-w-xs mb-8 text-xs font-medium">
          <li className="step step-primary">Currency</li>
          <li className="step">Balance</li>
          <li className="step">Finish</li>
        </ul>

        {/* Icon */}
        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-[#0166FF] mb-4">
          <FaMoneyBillWave size={28} />
        </div>

        <h2 className="text-2xl font-bold text-slate-800 mb-2">Select Base Currency</h2>
        <p className="text-slate-500 text-sm max-w-sm mb-6">
          Your base currency will be used for calculation and display across all dashboard summaries.
        </p>

        {/* Form control */}
        <div className="w-full max-w-xs mb-6">
          <select
            className="select select-bordered w-full bg-[#F3F4F6] border-slate-200 focus:outline-none focus:border-[#0166FF] font-medium"
            name="currency_type"
            value={stepData.currency_type || "MNT"}
            onChange={(e) => changeStepData("currency_type", e.target.value)}
          >
            <option value="MNT">MNT - Mongolian Tugrik (₮)</option>
            <option value="USD">USD - US Dollar ($)</option>
            <option value="EUR">EUR - Euro (€)</option>
            <option value="CNY">CNY - Chinese Yuan (¥)</option>
            <option value="JPY">JPY - Japanese Yen (¥)</option>
            <option value="GBP">GBP - British Pound (£)</option>
            <option value="KRW">KRW - Korean Won (₩)</option>
          </select>
        </div>

        <button
          type="button"
          className="btn bg-[#0166FF] hover:bg-blue-700 border-none w-full max-w-xs text-white rounded-full text-base font-medium"
          onClick={changeStep}
        >
          Confirm & Next
        </button>
      </div>
    </div>
  );
};

export default Currency;

