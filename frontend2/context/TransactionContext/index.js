import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { UserContext } from "../UserProvider";
import myAxios from "@/utils/axios";
import { toast } from "react-toastify";
import moment from "moment";

export const TransactionContext = createContext(null);

// The date input holds local time without a zone; the API stores UTC.
const toISO = (localTime) => new Date(localTime || Date.now()).toISOString();

const initialForm = {
  name: "",
  amount: "",
  transaction_type: "EXP",
  description: "",
  category_id: "",
  created_at: moment().format("YYYY-MM-DDTHH:mm"),
};

const TransactionProvider = ({ children }) => {
  const { user } = useContext(UserContext);

  const [transactionData, setTransactionData] = useState(initialForm);
  const [editingTransaction, setEditingTransaction] = useState(null);

  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totals, setTotals] = useState({
    totalIncome: 0,
    totalExpense: 0,
    netBalance: 0,
    initialBalance: 0,
    currency: "MNT",
  });
  const [breakdown, setBreakdown] = useState([]);

  const [isAddRecordOpen, setIsAddRecordOpen] = useState(false);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [isEditRecordOpen, setIsEditRecordOpen] = useState(false);

  const [filters, setFilters] = useState({
    type: "ALL",
    categoryId: "all",
    search: "",
    minAmount: 0,
    maxAmount: 10000000,
    dateRange: "all",
    sortOrder: "newest",
  });

  const [loading, setLoading] = useState(false);
  const [reFetch, setReFetch] = useState(false);

  const changeTransactionData = (key, value) => {
    setTransactionData((prev) => ({ ...prev, [key]: value }));
  };

  const defaultCategory = (type) =>
    ((type === "INC" && categories.find((c) => c.iconname === "salary")) || categories[0])?.id || "";

  /** Switches between income and expense. A category the user picked is kept. */
  const changeTransactionType = (type) =>
    setTransactionData((prev) => ({
      ...prev,
      transaction_type: type,
      category_id:
        !prev.category_id || prev.category_id === defaultCategory(prev.transaction_type)
          ? defaultCategory(type)
          : prev.category_id,
    }));

  const resetTransactionForm = () => {
    setTransactionData({
      ...initialForm,
      category_id: defaultCategory("EXP"),
      created_at: moment().format("YYYY-MM-DDTHH:mm"),
    });
    setEditingTransaction(null);
  };

  const getCategories = useCallback(async () => {
    try {
      const url = user?.id ? `/auth/getCategory?user_id=${user.id}` : "/auth/getCategory";
      const { data } = await myAxios.get(url);
      if (data.data) {
        setCategories(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch categories:", error);
    }
  }, [user?.id]);

  const getTotals = useCallback(async () => {
    if (!user?.id) return;
    try {
      const { data } = await myAxios.get(`/transactions/total/${user.id}`);
      setTotals({
        totalIncome: data.totalIncome || 0,
        totalExpense: data.totalExpense || 0,
        netBalance: data.netBalance !== undefined ? data.netBalance : 0,
        initialBalance: data.initialBalance || 0,
        currency: data.currency || user?.currency_type || "MNT",
      });
    } catch (error) {
      console.error("Failed to fetch totals:", error);
    }
  }, [user?.id, user?.currency_type, user?.balance]);

  const getBreakdown = useCallback(async () => {
    if (!user?.id) return;
    try {
      const { data } = await myAxios.get(`/transactions/breakdown/${user.id}`);
      if (data.breakdown) {
        setBreakdown(data.breakdown);
      }
    } catch (error) {
      console.error("Failed to fetch breakdown:", error);
    }
  }, [user?.id]);

  const getTransactions = useCallback(async () => {
    if (!user?.id) {
      setTransactions([]);
      return;
    }

    try {
      setLoading(true);
      const params = new URLSearchParams({
        user_id: user.id,
      });

      if (filters.type && filters.type !== "ALL") {
        params.append("type", filters.type);
      }
      if (filters.categoryId && filters.categoryId !== "all") {
        params.append("category_id", filters.categoryId);
      }
      if (filters.search) {
        params.append("search", filters.search);
      }

      const { data } = await myAxios.get(`/transactions/user/${user.id}?${params.toString()}`);
      if (data.transactions) {
        setTransactions(data.transactions);
      }
    } catch (error) {
      console.error("Failed to fetch transactions:", error);
    } finally {
      setLoading(false);
    }
  }, [user?.id, filters.type, filters.categoryId, filters.search]);

  const addTransaction = async (overrideData = null) => {
    if (!user?.id) {
      toast.error("Та эхлээд нэвтэрнэ үү.");
      return false;
    }

    const payload = overrideData || transactionData;

    if (!payload.name || !payload.amount) {
      toast.error("Нэр болон дүнгээ заавал оруулна уу.");
      return false;
    }

    try {
      await myAxios.post("/transactions/", {
        ...payload,
        user_id: user.id,
        category_id: payload.category_id || defaultCategory(payload.transaction_type) || null,
        amount: Number(payload.amount),
        created_at: toISO(payload.created_at),
      });

      toast.success("Гүйлгээг амжилттай нэмлээ!");
      resetTransactionForm();
      setIsAddRecordOpen(false);
      setReFetch((prev) => !prev);
      return true;
    } catch (error) {
      console.error("Add transaction error:", error);
      toast.error("Гүйлгээ нэмэхэд алдаа гарлаа: " + (error.response?.data?.message || "сервертэй холбогдож чадсангүй."));
      return false;
    }
  };

  const updateTransaction = async (id, updateData = transactionData) => {
    try {
      const { name, amount, transaction_type, description, category_id, created_at } = updateData;
      await myAxios.put(`/transactions/${id}`, {
        name,
        amount: Number(amount),
        transaction_type,
        description,
        category_id,
        created_at: toISO(created_at),
      });
      toast.success("Гүйлгээг амжилттай шинэчиллээ!");
      setIsEditRecordOpen(false);
      setEditingTransaction(null);
      setReFetch((prev) => !prev);
      return true;
    } catch (error) {
      console.error("Update transaction error:", error);
      toast.error("Гүйлгээ шинэчлэхэд алдаа гарлаа.");
      return false;
    }
  };

  const deleteTransaction = async (id) => {
    try {
      await myAxios.delete(`/transactions/${id}`);
      toast.success("Гүйлгээг устгалаа.");
      setReFetch((prev) => !prev);
    } catch (error) {
      console.error("Delete transaction error:", error);
      toast.error("Гүйлгээ устгахад алдаа гарлаа.");
    }
  };

  const addCategory = async (categoryPayload) => {
    try {
      const { data } = await myAxios.post("/auth/addCategory", {
        ...categoryPayload,
        user_id: user?.id || null,
      });

      toast.success("Ангилал амжилттай нэмэгдлээ!");
      setIsAddCategoryOpen(false);
      await getCategories();
      return data.category;
    } catch (error) {
      console.error("Add category error:", error);
      toast.error("Ангилал нэмэхэд алдаа гарлаа.");
    }
  };

  // Sync data whenever user or reFetch changes
  useEffect(() => {
    getCategories();
  }, [getCategories]);

  useEffect(() => {
    if (user?.id) {
      getTransactions();
      getTotals();
      getBreakdown();
    }
  }, [user?.id, reFetch, filters, getTransactions, getTotals, getBreakdown]);

  return (
    <TransactionContext.Provider
      value={{
        transactions,
        categories,
        totals,
        breakdown,
        loading,
        filters,
        setFilters,
        transactionData,
        setTransactionData,
        changeTransactionData,
        changeTransactionType,
        resetTransactionForm,
        editingTransaction,
        setEditingTransaction,
        isAddRecordOpen,
        setIsAddRecordOpen,
        isAddCategoryOpen,
        setIsAddCategoryOpen,
        isEditRecordOpen,
        setIsEditRecordOpen,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addCategory,
        refreshData: () => setReFetch((prev) => !prev),
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
};

export default TransactionProvider;

