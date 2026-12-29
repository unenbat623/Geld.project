import "@/styles/globals.css";
import { Fragment, useContext } from "react";
import Head from "next/head";
import { ToastContainer } from "react-toastify";
import UserProvider, { UserContext } from "@/context/UserProvider";
import { ThemeProvider } from "@/context/Theme";
import { StepProvider } from "@/context/stepContext";
import TransactionProvider from "@/context/TransactionContext";

/** Starts everything below afresh when the person changes, so nobody sees the previous person's data. */
function PerUser({ children }) {
  const { user } = useContext(UserContext);
  return <Fragment key={user?.id ?? "guest"}>{children}</Fragment>;
}

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>Geld — Хувийн санхүү</title>
        <meta name="description" content="Орлого, зарлагаа хялбар бүртгэж, хувийн санхүүгээ хянах апп." />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <meta name="theme-color" content="#0166FF" />
      </Head>
      <UserProvider>
        <PerUser>
          <TransactionProvider>
            <ThemeProvider>
              <StepProvider>
                <Component {...pageProps} />
              </StepProvider>
            </ThemeProvider>
          </TransactionProvider>
        </PerUser>
        <ToastContainer position="top-right" autoClose={3000} />
      </UserProvider>
    </>
  );
}

