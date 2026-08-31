import React, { useContext } from "react";
import { StepContext } from "@/context/stepContext";
import { FaCheck } from "react-icons/fa";
import { GeldLogo } from "@/components/common/GeldLogo";

const Finish = () => {
  const { goToDashboard } = useContext(StepContext);

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <div className="w-full max-w-lg bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col items-center text-center">
        {/* Logo */}
        <div className="mb-6">
          <GeldLogo size="md" />
        </div>


        {/* Stepper */}
        <ul className="steps w-full max-w-xs mb-8 text-xs font-medium">
          <li className="step step-primary">Currency</li>
          <li className="step step-primary">Balance</li>
          <li className="step step-primary">Finish</li>
        </ul>

        {/* Icon */}
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-green-600 mb-4">
          <FaCheck size={26} />
        </div>

        <h2 className="text-2xl font-bold text-slate-800 mb-2">Good Job!</h2>
        <p className="text-slate-500 text-sm max-w-sm mb-8 leading-relaxed">
          Your wallet setup is complete. You can now start adding records, tracking your expenses, and viewing charts.
        </p>

        <button
          type="button"
          className="btn bg-[#0166FF] hover:bg-blue-700 border-none w-full max-w-xs text-white rounded-full text-base font-medium"
          onClick={goToDashboard}
        >
          Go to Dashboard
        </button>
      </div>
    </div>
  );
};

export default Finish;

