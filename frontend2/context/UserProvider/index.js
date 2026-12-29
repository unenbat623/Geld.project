import myAxios, { getToken, setToken } from "@/utils/axios";
import React, { createContext, useState, useEffect } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/router";

export const UserContext = createContext();

const OFFLINE = "Сервертэй холбогдож чадсангүй. Интернэтээ шалгаад дахин оролдоно уу.";

const EMPTY_FORM = { email: "", password: "", rePassword: "", name: "", currency_type: "MNT", balance: 0 };

const PUBLIC_PAGES = ["/login", "/signup", "/404"];

const UserProvider = ({ children }) => {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  // True once the saved session has been read, so pages do not redirect too early.
  const [ready, setReady] = useState(false);

  const [formUserData, setLoginUserData] = useState(EMPTY_FORM);

  // Restore user session from localStorage
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem("geld_user");
      if (savedUser && getToken()) {
        setUser(JSON.parse(savedUser));
      }
    } catch (e) {
      console.error("Failed to load user from localStorage:", e);
    } finally {
      setLoading(false);
      setReady(true);
    }
  }, []);

  // The API answers 401 once a session has ended or expired.
  useEffect(() => {
    const id = myAxios.interceptors.response.use(undefined, (error) => {
      if (error.response?.status === 401) clearSession();
      return Promise.reject(error);
    });
    return () => myAxios.interceptors.response.eject(id);
  }, []);

  useEffect(() => {
    if (ready && !user && !PUBLIC_PAGES.includes(router.pathname)) router.replace("/login");
  }, [ready, user, router.pathname]);

  const saveSession = (data) => {
    setToken(data.token);
    localStorage.setItem("geld_user", JSON.stringify(data.user));
    setUser(data.user);
  };

  const clearSession = () => {
    setToken(null);
    localStorage.removeItem("geld_user");
    setUser(null);
    setLoginUserData(EMPTY_FORM);
  };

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
        saveSession(data);
        setLoginUserData((prev) => ({ ...prev, password: "", rePassword: "" }));
        toast.success("Амжилттай нэвтэрлээ!");
        router.push("/");
      }
    } catch (error) {
      const msg = error.response?.data?.message || OFFLINE;
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    // The request reads the token before it is cleared, and signing out must work offline too.
    myAxios
      .post("/auth/signout", null, { headers: { Authorization: `Bearer ${getToken()}` } })
      .catch(() => {});
    clearSession();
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
    if (formUserData.password.length < 8) {
      toast.error("Нууц үг дор хаяж 8 тэмдэгт байх ёстой.");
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
        saveSession(data);
        setLoginUserData((prev) => ({ ...prev, password: "", rePassword: "" }));
        toast.success("Бүртгэл амжилттай үүслээ!");
        router.push("/sign_step");
      }
    } catch (error) {
      const msg = error.response?.data?.message || OFFLINE;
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
      const msg = error.response?.data?.message || OFFLINE;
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

