import React, { useContext, useState } from "react";
import { useRouter } from "next/router";
import { UserContext } from "@/context/UserProvider";
import { TransactionContext } from "@/context/TransactionContext";
import { FaWallet, FaPlus, FaBars, FaTimes, FaUser, FaSignOutAlt, FaTachometerAlt, FaList } from "react-icons/fa";
import RecordForm from "@/components/form/addRecordForm";
import CategoryForm from "@/components/form/addCategoryForm";

const Navbar = () => {
  const router = useRouter();
  const { user, logout } = useContext(UserContext);
  const { isAddRecordOpen, setIsAddRecordOpen, isAddCategoryOpen, setIsAddCategoryOpen } = useContext(TransactionContext);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path) => router.pathname === path;

  return (
    <>
      <header className="w-full bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Left: Logo & Nav Links */}
            <div className="flex items-center gap-8">
              <button
                onClick={() => router.push("/")}
                className="flex items-center gap-2.5 text-left focus:outline-none"
              >
                <div className="w-9 h-9 rounded-xl bg-[#0166FF] flex items-center justify-center text-white shadow-sm">
                  <FaWallet size={18} />
                </div>
                <span className="font-bold text-xl tracking-tight text-slate-800">Geld</span>
              </button>

              <nav className="hidden md:flex items-center gap-2">
                <button
                  onClick={() => router.push("/")}
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive("/")
                      ? "text-[#0166FF] bg-blue-50 font-semibold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  Dashboard
                </button>
                <button
                  onClick={() => router.push("/record")}
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive("/record")
                      ? "text-[#0166FF] bg-blue-50 font-semibold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  Records
                </button>
                <button
                  onClick={() => router.push("/profile")}
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive("/profile")
                      ? "text-[#0166FF] bg-blue-50 font-semibold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  Profile
                </button>
              </nav>
            </div>

            {/* Right: + Record & User Profile Dropdown */}
            <div className="hidden md:flex items-center gap-4">
              <button
                onClick={() => setIsAddRecordOpen(true)}
                className="btn btn-sm sm:btn-md bg-[#0166FF] hover:bg-blue-700 border-none text-white rounded-full px-4 sm:px-5 font-normal flex items-center gap-2 shadow-sm"
              >
                <FaPlus size={12} />
                <span>Record</span>
              </button>

              <div className="dropdown dropdown-end">
                <label
                  tabIndex={0}
                  className="btn btn-ghost btn-circle avatar border border-slate-200 cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-[#0166FF] font-bold text-sm">
                    {user?.avatar_img ? (
                      <img src={user.avatar_img} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      user?.name?.charAt(0)?.toUpperCase() || "U"
                    )}
                  </div>
                </label>
                <ul
                  tabIndex={0}
                  className="menu menu-sm dropdown-content mt-3 z-30 p-2 shadow-lg bg-base-100 rounded-2xl w-56 border border-slate-100"
                >
                  <li className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="font-semibold text-slate-800 truncate">{user?.name || "User"}</p>
                    <p className="text-xs text-slate-400 truncate">{user?.email || ""}</p>
                  </li>
                  <li>
                    <a onClick={() => router.push("/profile")} className="py-2 text-slate-700">
                      <FaUser className="text-slate-400" />
                      <span>Profile</span>
                    </a>
                  </li>
                  <li>
                    <a onClick={logout} className="py-2 text-red-600 hover:bg-red-50">
                      <FaSignOutAlt className="text-red-400" />
                      <span>Logout</span>
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            {/* Mobile Hamburger Button */}
            <div className="flex md:hidden items-center gap-2">
              <button
                onClick={() => setIsAddRecordOpen(true)}
                className="btn btn-xs bg-[#0166FF] hover:bg-blue-700 border-none text-white rounded-full px-3 font-normal flex items-center gap-1"
              >
                <FaPlus size={10} />
                <span>Record</span>
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-slate-600 hover:text-slate-900 focus:outline-none"
              >
                {mobileMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-2">
            <div className="flex items-center gap-3 px-3 py-2 bg-slate-50 rounded-xl mb-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-[#0166FF] font-bold">
                {user?.avatar_img ? (
                  <img src={user.avatar_img} alt={user.name} className="w-full h-full object-cover rounded-full" />
                ) : (
                  user?.name?.charAt(0)?.toUpperCase() || "U"
                )}
              </div>
              <div className="overflow-hidden">
                <p className="font-semibold text-slate-800 text-sm truncate">{user?.name || "User"}</p>
                <p className="text-xs text-slate-400 truncate">{user?.email || ""}</p>
              </div>
            </div>

            <button
              onClick={() => {
                router.push("/");
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                isActive("/") ? "text-[#0166FF] bg-blue-50 font-semibold" : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <FaTachometerAlt />
              <span>Dashboard</span>
            </button>

            <button
              onClick={() => {
                router.push("/record");
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                isActive("/record") ? "text-[#0166FF] bg-blue-50 font-semibold" : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <FaList />
              <span>Records</span>
            </button>

            <button
              onClick={() => {
                router.push("/profile");
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium ${
                isActive("/profile") ? "text-[#0166FF] bg-blue-50 font-semibold" : "text-slate-700 hover:bg-slate-50"
              }`}
            >
              <FaUser />
              <span>Profile</span>
            </button>

            <div className="border-t border-slate-100 pt-2 mt-2">
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <FaSignOutAlt />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Global Modals */}
      {isAddRecordOpen && <RecordForm open={isAddRecordOpen} closeForm={() => setIsAddRecordOpen(false)} />}
      {isAddCategoryOpen && <CategoryForm open={isAddCategoryOpen} closeForm={() => setIsAddCategoryOpen(false)} />}
    </>
  );
};

export default Navbar;

