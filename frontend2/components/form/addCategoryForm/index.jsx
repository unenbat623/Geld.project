import React, { useContext, useState } from "react";
import { TransactionContext } from "@/context/TransactionContext";
import { availableIcons, availableColors, getIcons } from "@/utils";
import { FaTimes, FaCheckCircle } from "react-icons/fa";
import { toast } from "react-toastify";

const CategoryForm = ({ open, closeForm }) => {
  const { addCategory } = useContext(TransactionContext);
  const [name, setName] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("home");
  const [selectedColor, setSelectedColor] = useState("#0166FF");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter a category name");
      return;
    }
    setLoading(true);
    try {
      await addCategory({
        name: name.trim(),
        iconname: selectedIcon,
        category_color: selectedColor,
      });
      toast.success("Category added!");
      closeForm();
    } catch (err) {
      toast.error("Failed to add category. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const iconList = (availableIcons || []).map((i) => (typeof i === "string" ? { id: i, icon: getIcons(i, "#64748B") } : i));

  const colorList = availableColors || [
    "#0166FF", "#22C55E", "#EF4444", "#F97316", "#8B5CF6",
    "#EC4899", "#14B8A6", "#F59E0B", "#64748B", "#1E293B",
  ];

  return (
    <dialog className="modal modal-open" open={open}>
      <div className="modal-backdrop bg-black/30 backdrop-blur-sm" onClick={closeForm}></div>
      <div className="modal-box max-w-md shadow-2xl rounded-3xl p-0 overflow-hidden relative z-10">
        {/* Header */}
        <div className="flex justify-between items-center px-6 py-5 border-b border-slate-100">
          <h2 className="font-bold text-slate-800 text-lg">Add Category</h2>
          <button
            onClick={closeForm}
            className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <FaTimes size={14} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
          {/* Preview */}
          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl"
              style={{ backgroundColor: selectedColor }}
            >
              {getIcons(selectedIcon, "white")}
            </div>
            <div>
              <p className="font-semibold text-slate-800">{name || "Category Name"}</p>
              <p className="text-xs text-slate-400 capitalize">{selectedIcon}</p>
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-1.5">Category Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input input-bordered w-full bg-[#F9FAFB] border-slate-200 focus:outline-none focus:border-[#0166FF]"
              placeholder="e.g. Food, Transport..."
            />
          </div>

          {/* Icon Picker */}
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-2">Choose Icon</label>
            <div className="grid grid-cols-8 gap-2">
              {iconList.map((iconObj) => (
                <button
                  key={iconObj.id}
                  type="button"
                  onClick={() => setSelectedIcon(iconObj.id)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm transition-all ${
                    selectedIcon === iconObj.id
                      ? "ring-2 ring-[#0166FF] scale-110"
                      : "bg-slate-100 hover:bg-slate-200"
                  }`}
                  style={selectedIcon === iconObj.id ? { backgroundColor: selectedColor + "30" } : {}}
                  title={iconObj.name || iconObj.id}
                >
                  {getIcons(iconObj.id, selectedIcon === iconObj.id ? selectedColor : "#64748B")}
                </button>
              ))}
            </div>
          </div>

          {/* Color Picker */}
          <div>
            <label className="text-xs font-semibold text-slate-600 block mb-2">Choose Color</label>
            <div className="flex flex-wrap gap-2">
              {colorList.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`w-8 h-8 rounded-full transition-all ${
                    selectedColor === color ? "ring-2 ring-offset-2 ring-slate-400 scale-110" : ""
                  }`}
                  style={{ backgroundColor: color }}
                  title={color}
                />
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="btn w-full rounded-full bg-[#0166FF] hover:bg-blue-700 border-none text-white font-semibold text-sm shadow-sm"
          >
            {loading ? (
              <span className="loading loading-spinner loading-sm"></span>
            ) : (
              <>
                <FaCheckCircle size={14} />
                Add Category
              </>
            )}
          </button>
        </form>
      </div>
    </dialog>
  );
};

export default CategoryForm;

