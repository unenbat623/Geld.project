import React from "react";
import {
  FaHome,
  FaUtensils,
  FaShoppingCart,
  FaCar,
  FaGamepad,
  FaLaptop,
  FaMoneyBillWave,
  FaChartLine,
  FaGift,
  FaHeartbeat,
  FaTags,
  FaWineGlassAlt,
  FaTshirt,
  FaGraduationCap,
  FaPlane,
  FaFileInvoiceDollar,
} from "react-icons/fa";
import moment from "moment";

export const availableIcons = [
  { id: "home", name: "Home", icon: <FaHome size={20} /> },
  { id: "food", name: "Food", icon: <FaUtensils size={20} /> },
  { id: "shopping", name: "Shopping", icon: <FaShoppingCart size={20} /> },
  { id: "transport", name: "Transport", icon: <FaCar size={20} /> },
  { id: "entertainment", name: "Entertainment", icon: <FaGamepad size={20} /> },
  { id: "communication", name: "PC & Comm", icon: <FaLaptop size={20} /> },
  { id: "salary", name: "Salary", icon: <FaMoneyBillWave size={20} /> },
  { id: "investment", name: "Investment", icon: <FaChartLine size={20} /> },
  { id: "financial", name: "Finance", icon: <FaFileInvoiceDollar size={20} /> },
  { id: "gift", name: "Gift", icon: <FaGift size={20} /> },
  { id: "health", name: "Health", icon: <FaHeartbeat size={20} /> },
  { id: "travel", name: "Travel", icon: <FaPlane size={20} /> },
  { id: "education", name: "Education", icon: <FaGraduationCap size={20} /> },
  { id: "clothing", name: "Clothing", icon: <FaTshirt size={20} /> },
  { id: "drinks", name: "Drinks", icon: <FaWineGlassAlt size={20} /> },
  { id: "others", name: "Other", icon: <FaTags size={20} /> },
];

export const availableColors = [
  "#0166FF",
  "#0284C7",
  "#0D9488",
  "#16A34A",
  "#22C55E",
  "#84CC16",
  "#EAB308",
  "#F59E0B",
  "#EA580C",
  "#EF4444",
  "#E11D48",
  "#EC4899",
  "#A855F7",
  "#6366F1",
  "#64748B",
];

export const getIcons = (iconName = "home", iconColor = "white", size = 20) => {
  const normalized = (iconName || "home").toLowerCase();
  const style = { color: iconColor };

  switch (normalized) {
    case "food":
    case "food & drinks":
      return <FaUtensils size={size} style={style} />;
    case "shopping":
      return <FaShoppingCart size={size} style={style} />;
    case "transport":
    case "transportation":
    case "car":
      return <FaCar size={size} style={style} />;
    case "entertainment":
    case "life & entertainment":
    case "game":
      return <FaGamepad size={size} style={style} />;
    case "communication":
    case "communication, pc":
    case "laptop":
      return <FaLaptop size={size} style={style} />;
    case "salary":
    case "income":
    case "money":
      return <FaMoneyBillWave size={size} style={style} />;
    case "investment":
    case "investments":
      return <FaChartLine size={size} style={style} />;
    case "financial":
    case "financial expenses":
    case "bill":
      return <FaFileInvoiceDollar size={size} style={style} />;
    case "gift":
      return <FaGift size={size} style={style} />;
    case "health":
      return <FaHeartbeat size={size} style={style} />;
    case "travel":
      return <FaPlane size={size} style={style} />;
    case "education":
      return <FaGraduationCap size={size} style={style} />;
    case "clothing":
      return <FaTshirt size={size} style={style} />;
    case "drinks":
      return <FaWineGlassAlt size={size} style={style} />;
    case "home":
    case "housing":
      return <FaHome size={size} style={style} />;
    default:
      return <FaTags size={size} style={style} />;
  }
};

export const getCurrencySymbol = (name = "MNT") => {
  const cur = {
    USD: "$",
    MNT: "₮",
    EUR: "€",
    CNY: "¥",
    JPY: "¥",
    GBP: "£",
    KRW: "₩",
  };
  return cur[name] || "₮";
};

export const formatMoney = (amount, currency = "MNT") => {
  if (amount === undefined || amount === null || isNaN(amount)) return `0 ${getCurrencySymbol(currency)}`;
  const formatted = Math.abs(Number(amount)).toLocaleString("en-US");
  return `${Number(amount) < 0 ? "-" : ""}${formatted} ${getCurrencySymbol(currency)}`;
};

/** Makes a phone photo small enough to upload. A picture this browser cannot open is sent as it is. */
export const shrinkPhoto = async (file, size = 512) => {
  try {
    const image = await createImageBitmap(file);
    const scale = Math.min(1, size / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    context.fillStyle = "#fff"; // JPEG has no transparency.
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return (await new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.85))) || file;
  } catch {
    return file;
  }
};

export const formatDate = (dateString) => {
  if (!dateString) return "";
  const date = moment(dateString);
  const now = moment();

  if (date.isSame(now, "day")) {
    return `Өнөөдөр, ${date.format("HH:mm")}`;
  } else if (date.isSame(now.clone().subtract(1, "days"), "day")) {
    return `Өчигдөр, ${date.format("HH:mm")}`;
  } else {
    return date.format("YYYY.MM.DD HH:mm");
  }
};

