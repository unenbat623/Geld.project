import React, { useContext, useState } from "react";
import { useRouter } from "next/router";
import { UserContext } from "../../context/UserProvider";
import { FaWallet, FaUser, FaEnvelope, FaLock, FaEye, FaEyeSlash, FaArrowRight } from "react-icons/fa";
import AuthHero from "../auth/AuthHero";

const SignUp = () => {
  const router = useRouter();
  const { formUserData, changeFormUserData, signup, loading } = useContext(UserContext);
  const [showPassword, setShowPassword] = useState(false);
  const [showRePassword, setShowRePassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    signup();
  };

  return (
    <div className="flex min-h-screen w-full bg-slate-50 font-sans">
      {/* Left Form Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 sm:px-12 lg:px-16 xl:px-24 bg-white">
        <div className="w-full max-w-md flex flex-col items-center">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8 cursor-pointer" onClick={() => router.push("/")}>
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#0166FF] to-blue-500 flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
              <FaWallet size={20} />
            </div>
            <span className="font-extrabold text-2xl tracking-tight text-slate-800">Geld</span>
          </div>

          <div className="text-center mb-8">
            <h1 className="font-bold text-2xl sm:text-3xl text-slate-900 tracking-tight">Create your account</h1>
            <p className="text-slate-500 text-sm mt-2">Sign up in seconds to start tracking your money smartly</p>
          </div>

          <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
            {/* Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <FaUser size={14} />
                </div>
                <input
                  type="text"
                  placeholder="John Doe"
                  name="name"
                  required
                  onChange={(e) => changeFormUserData("name", e.target.value)}
                  className="input input-bordered bg-slate-50/80 hover:bg-white focus:bg-white border-slate-200 w-full pl-10 text-sm rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#0166FF]/20 focus:border-[#0166FF]"
                  value={formUserData.name || ""}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <FaEnvelope size={14} />
                </div>
                <input
                  type="email"
                  placeholder="name@example.com"
                  name="email"
                  required
                  onChange={(e) => changeFormUserData("email", e.target.value)}
                  className="input input-bordered bg-slate-50/80 hover:bg-white focus:bg-white border-slate-200 w-full pl-10 text-sm rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#0166FF]/20 focus:border-[#0166FF]"
                  value={formUserData.email || ""}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <FaLock size={14} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  name="password"
                  required
                  onChange={(e) => changeFormUserData("password", e.target.value)}
                  className="input input-bordered bg-slate-50/80 hover:bg-white focus:bg-white border-slate-200 w-full pl-10 pr-10 text-sm rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#0166FF]/20 focus:border-[#0166FF]"
                  value={formUserData.password || ""}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <FaEyeSlash size={15} /> : <FaEye size={15} />}
                </button>
              </div>
            </div>

            {/* Re-Password */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Confirm Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <FaLock size={14} />
                </div>
                <input
                  type={showRePassword ? "text" : "password"}
                  placeholder="••••••••"
                  name="rePassword"
                  required
                  onChange={(e) => changeFormUserData("rePassword", e.target.value)}
                  className="input input-bordered bg-slate-50/80 hover:bg-white focus:bg-white border-slate-200 w-full pl-10 pr-10 text-sm rounded-xl transition-all focus:outline-none focus:ring-2 focus:ring-[#0166FF]/20 focus:border-[#0166FF]"
                  value={formUserData.rePassword || ""}
                />
                <button
                  type="button"
                  onClick={() => setShowRePassword(!showRePassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
                >
                  {showRePassword ? <FaEyeSlash size={15} /> : <FaEye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn bg-[#0166FF] hover:bg-blue-700 border-none w-full text-base text-white font-medium rounded-xl mt-3 shadow-lg shadow-blue-500/25 transition-all gap-2"
            >
              {loading ? (
                <span className="loading loading-spinner loading-sm"></span>
              ) : (
                <>
                  <span>Create Account</span>
                  <FaArrowRight size={13} />
                </>
              )}
            </button>
          </form>

          <div className="flex items-center gap-2 mt-6 text-sm text-slate-600">
            <span>Already have an account?</span>
            <button
              type="button"
              className="text-[#0166FF] font-semibold hover:underline"
              onClick={() => router.push("/login")}
            >
              Log in
            </button>
          </div>
        </div>
      </div>

      {/* Right Hero Section */}
      <AuthHero
        title="Smart Money Management"
        subtitle="Gain complete financial control. Log transactions seamlessly, set budgets, and watch your wealth grow with interactive analytics."
      />
    </div>
  );
};

export default SignUp;


