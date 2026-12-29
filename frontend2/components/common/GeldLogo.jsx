import React from "react";

export const GeldIcon = ({ size = 36, className = "" }) => (
  <img src="/icon.svg" width={size} height={size} alt="" className={className} />
);

export const GeldLogo = ({
  size = "md",
  showText = true,
  textColor = "text-slate-900",
  className = "",
  onClick,
}) => {
  const iconSizes = {
    sm: 28,
    md: 36,
    lg: 44,
    xl: 52,
  };

  const textSizes = {
    sm: "text-lg font-bold",
    md: "text-xl font-extrabold tracking-tight",
    lg: "text-2xl font-extrabold tracking-tight",
    xl: "text-3xl font-black tracking-tight",
  };

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center gap-2.5 select-none ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      <GeldIcon size={iconSizes[size] || 36} />
      {showText && (
        <div className="flex items-center">
          <span className={`${textSizes[size] || "text-xl font-extrabold"} ${textColor}`}>
            Geld
          </span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#0166FF] ml-1 mb-2"></span>
        </div>
      )}
    </div>
  );
};

export default GeldLogo;
