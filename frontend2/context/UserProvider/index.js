import myAxios from "@/utils/axios";
import React, { createContext, useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/router";

export const UserContext = createContext();

const UserProvider = ({ children }) => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [formUserData, setLoginUserData] = useState({
    email: "",
    password: "",
    rePassword: "",
    name: "",
    currency_type: "MNT",
    balance: 0,
  });

  // Restore user session from localStorage
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("geld_user");
      if (savedUser) {
        setUser(JSON.parse(savedUser));
      }
    } catch (e) {
      console.error("Failed to load user from localStorage:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  const changeFormUserData = (key, value) => {
    setLoginUserData((prev) => ({ ...prev, [key]: value }));
  };

  const login = async () => {
    if (!formUserData.email || !formUserData.password) {
      toast.error("И-мэйл болон нууц үгээ оруулна уу.");
      return;
    }

    if (!formUserData.email.includes("@")) {
      toast.error("Зөв и-мэйл хаяг оруулна уу.");
      return;
    }

    try {
      setLoading(true);
      const { data } = await myAxios.post("/auth/signin", {
        userEmail: formUserData.email,
        userPassword: formUserData.password,
      });

      if (data.user) {
        setUser(data.user);
        localStorage.setItem("geld_user", JSON.stringify(data.user));
        toast.success("Амжилттай нэвтэрлээ!");
        router.push("/");
      }
    } catch (error) {
      const msg = error.response?.data?.message || error.message || "Нэвтрэхэд алдаа гарлаа.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("geld_user");
    router.push("/login");
    toast.info("Системээс гарлаа.");
  };

  const signup = async () => {
    if (
      !formUserData.email ||
      !formUserData.password ||
      !formUserData.rePassword ||
      !formUserData.name
    ) {
      toast.error("Бүх талбарыг бөглөнө үү.");
      return;
    }
    if (!formUserData.email.includes("@")) {
      toast.error("И-мэйл хаяг буруу байна (@ агуулсан байх).");
      return;
    }
    if (formUserData.password !== formUserData.rePassword) {
      toast.error("Нууц үг хоорондоо тохирохгүй байна.");
      return;
    }

    try {
      setLoading(true);
      const { data } = await myAxios.post("/auth/signup", {
        email: formUserData.email,
        password: formUserData.password,
        name: formUserData.name,
      });

      if (data.user) {
        setUser(data.user);
        localStorage.setItem("geld_user", JSON.stringify(data.user));
        toast.success("Бүртгэл амжилттай үүслээ!");
        router.push("/sign_step");
      }
    } catch (error) {
      const msg = error.response?.data?.message || error.message || "Бүртгэл хийхэд алдаа гарлаа.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const updateUserProfile = async (updateData) => {
    if (!user || !user.id) return;
    try {
      setLoading(true);
      const { data } = await myAxios.put(`/users/${user.id}`, updateData);
      if (data.user) {
        const updated = { ...user, ...data.user };
        setUser(updated);
        localStorage.setItem("geld_user", JSON.stringify(updated));
        toast.success("Мэдээлэл амжилттай шинэчлэгдлээ!");
        return updated;
      }
    } catch (error) {
      const msg = error.response?.data?.message || error.message || "Шинэчлэхэд алдаа гарлаа.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <UserContext.Provider
      value={{
        user,
        setUser,
        loading,
        formUserData,
        changeFormUserData,
        login,
        logout,
        signup,
        updateUserProfile,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export default UserProvider;

