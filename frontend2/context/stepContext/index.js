import React, { createContext, useState, useContext } from "react";
import myAxios from "@/utils/axios";
import { toast } from "react-toastify";
import { UserContext } from "../UserProvider";
import { useRouter } from "next/router";

export const StepContext = createContext();

export const StepProvider = ({ children }) => {
  const router = useRouter();
  const { user, setUser } = useContext(UserContext);
  const [step, setStep] = useState(1);
  const [stepData, setStepData] = useState({
    currency_type: "MNT",
    balance: 0,
  });

  const changeStep = () => {
    setStep((prevStep) => prevStep + 1);
  };

  const changeStepData = (key, value) => {
    setStepData((prev) => ({ ...prev, [key]: value }));
  };

  const goToDashboard = async () => {
    if (!user || !user.id) {
      router.push("/login");
      return;
    }

    try {
      const { data } = await myAxios.put("/users/" + user.id, {
        currency_type: stepData.currency_type || "MNT",
        balance: parseFloat(stepData.balance) || 0,
      });

      if (data.user) {
        const updatedUser = { ...user, ...data.user };
        setUser(updatedUser);
        localStorage.setItem("geld_user", JSON.stringify(updatedUser));
      }

      toast.success("Тохиргоо амжилттай хадгалагдлаа!");
      setStep(1);
      router.push("/");
    } catch (error) {
      console.error("Step completion error:", error);
      toast.error("Хадгалахад алдаа гарлаа.");
      router.push("/");
    }
  };

  return (
    <StepContext.Provider
      value={{ step, setStep, changeStep, stepData, changeStepData, goToDashboard }}
    >
      {children}
    </StepContext.Provider>
  );
};

