import React, { useContext, useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { UserContext } from "@/context/UserProvider";
import { TransactionContext } from "@/context/TransactionContext";
import { FaUser, FaEnvelope, FaMoneyBillWave, FaCamera, FaArrowLeft, FaCoins } from "react-icons/fa";
import { formatMoney, getCurrencySymbol } from "@/utils";
import myAxios, { imageUrl } from "@/utils/axios";
import { toast } from "react-toastify";

const ProfilePage = () => {
  const router = useRouter();
  const { user, updateUserProfile } = useContext(UserContext);
  const { totals } = useContext(TransactionContext);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    currency_type: "MNT",
    balance: 0,
    bio: "",
  });

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        currency_type: user.currency_type || "MNT",
        balance: user.balance || 0,
        bio: user.bio || "",
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    await updateUserProfile({
      name: formData.name,
      currency_type: formData.currency_type,
      balance: parseFloat(formData.balance) || 0,
      bio: formData.bio,
    });
    setSaving(false);
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !user?.id) return;

    const data = new FormData();
    data.append("image", file);

    try {
      setUploading(true);
      const res = await myAxios.post(`/api/image/upload/${user.id}`, data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (res.data?.imageUrl) {
        await updateUserProfile({ avatar_img: res.data.imageUrl });
      }
    } catch (error) {
      console.error("Avatar upload error:", error);
      toast.error(error.response?.data?.message || "Зураг хуулахад алдаа гарлаа.");
    } finally {
      setUploading(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Settings</span>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">User Profile</h1>
          </div>
          <button
            onClick={() => router.push("/")}
            className="btn btn-ghost btn-sm sm:btn-md gap-2 text-slate-600 hover:text-slate-900"
          >
            <FaArrowLeft size={14} />
            <span>Dashboard</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: User Card & Stats */}
          <div className="flex flex-col gap-6">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80 flex flex-col items-center text-center">
              <div className="relative mb-4">
                <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-[#0166FF] font-bold text-3xl overflow-hidden border-4 border-white shadow-md">
                  {user.avatar_img ? (
                    <img src={imageUrl(user.avatar_img)} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    user.name?.charAt(0)?.toUpperCase() || "U"
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleAvatarClick}
                  disabled={uploading}
                  className="absolute bottom-0 right-0 p-2 bg-[#0166FF] text-white rounded-full shadow-lg hover:bg-blue-700 transition-colors"
                  title="Change avatar"
                >
                  <FaCamera size={14} />
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  className="hidden"
                />
              </div>

              <h2 className="text-xl font-bold text-slate-800">{user.name}</h2>
              <p className="text-slate-500 text-sm mb-4">{user.email}</p>

              {user.bio && (
                <p className="text-xs text-slate-600 italic bg-slate-50 p-3 rounded-xl w-full text-left mb-4">
                  "{user.bio}"
                </p>
              )}

              <div className="w-full border-t border-slate-100 pt-4 flex flex-col gap-2 text-left">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Base Currency:</span>
                  <span className="font-semibold text-slate-800">
                    {user.currency_type || "MNT"} ({getCurrencySymbol(user.currency_type)})
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Member Since:</span>
                  <span className="font-semibold text-slate-800">
                    {user.created_at ? new Date(user.created_at).toLocaleDateString() : "Recent"}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Stats Widget */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200/80">
              <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                <FaCoins className="text-[#0166FF]" />
                <span>Financial Overview</span>
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-600">Total Income</span>
                  <span className="font-bold text-green-600">
                    +{formatMoney(totals.totalIncome, user.currency_type)}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-50 rounded-xl">
                  <span className="text-slate-600">Total Expense</span>
                  <span className="font-bold text-red-600">
                    -{formatMoney(totals.totalExpense, user.currency_type)}
                  </span>
                </div>
                <div className="flex justify-between items-center p-3 bg-blue-50/60 rounded-xl">
                  <span className="text-slate-700 font-medium">Net Balance</span>
                  <span className="font-bold text-[#0166FF]">
                    {formatMoney(totals.netBalance, user.currency_type)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Edit Profile Form */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80">
            <h2 className="text-xl font-bold text-slate-800 mb-6 pb-3 border-b border-slate-100">
              Account Details
            </h2>

            <form onSubmit={handleSave} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label text-xs font-semibold text-slate-600 pb-1">Full Name</label>
                  <div className="relative">
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      className="input input-bordered w-full bg-[#F9FAFB] border-slate-200 focus:outline-none focus:border-[#0166FF]"
                      placeholder="John Doe"
                    />
                  </div>
                </div>

                <div>
                  <label className="label text-xs font-semibold text-slate-600 pb-1">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    disabled
                    value={formData.email}
                    className="input input-bordered w-full bg-slate-100 border-slate-200 text-slate-500 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label text-xs font-semibold text-slate-600 pb-1">Base Currency</label>
                  <select
                    name="currency_type"
                    value={formData.currency_type}
                    onChange={handleChange}
                    className="select select-bordered w-full bg-[#F9FAFB] border-slate-200 focus:outline-none focus:border-[#0166FF]"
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

                <div>
                  <label className="label text-xs font-semibold text-slate-600 pb-1">Starting Balance</label>
                  <input
                    type="number"
                    name="balance"
                    step="any"
                    value={formData.balance}
                    onChange={handleChange}
                    className="input input-bordered w-full bg-[#F9FAFB] border-slate-200 focus:outline-none focus:border-[#0166FF]"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <label className="label text-xs font-semibold text-slate-600 pb-1">Bio / Note</label>
                <textarea
                  name="bio"
                  rows="4"
                  value={formData.bio}
                  onChange={handleChange}
                  placeholder="Tell something about yourself or financial goals..."
                  className="textarea textarea-bordered w-full bg-[#F9FAFB] border-slate-200 focus:outline-none focus:border-[#0166FF]"
                ></textarea>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="btn bg-[#0166FF] hover:bg-blue-700 border-none text-white px-8 rounded-full font-medium shadow-sm transition-all"
                >
                  {saving ? <span className="loading loading-spinner loading-sm"></span> : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

