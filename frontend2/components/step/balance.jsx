import React, { useContext } from "react";
import { StepContext } from "@/context/stepContext";
import { FaCoins, FaWallet } from "react-icons/fa";
import { getCurrencySymbol } from "@/utils";

const Balance = () => {
  const { changeStepData, stepData, changeStep } = useContext(StepContext);

  const handleSubmit = (e) => {
    e.preventDefault();
    changeStep();
  };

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
          <li className="step step-primary">Balance</li>
          <li className="step">Finish</li>
        </ul>

        {/* Icon */}
        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-[#0166FF] mb-4">
          <FaCoins size={28} />
        </div>

        <h2 className="text-2xl font-bold text-slate-800 mb-2">Set Initial Balance</h2>
        <p className="text-slate-500 text-sm max-w-sm mb-6">
          How much money or cash is currently in your wallet or bank account?
        </p>

        {/* Form control */}
        <form onSubmit={handleSubmit} className="w-full max-w-xs mb-6">
          <div className="relative flex items-center">
            <input
              placeholder="0.00"
              name="balance"
              type="number"
              min="0"
              step="any"
              required
              value={stepData.balance === 0 ? "" : stepData.balance}
              onChange={(e) => changeStepData("balance", e.target.value)}
              className="input input-bordered w-full bg-[#F3F4F6] border-slate-200 focus:outline-none focus:border-[#0166FF] font-semibold text-lg pr-12"
            />
            <span className="absolute right-4 text-slate-400 font-bold">
              {getCurrencySymbol(stepData.currency_type)}
            </span>
          </div>

          <button
            type="submit"
            className="btn bg-[#0166FF] hover:bg-blue-700 border-none w-full text-white rounded-full text-base font-medium mt-6"
          >
            Confirm & Next
          </button>
        </form>
      </div>
    </div>
  );
};

export default Balance;

