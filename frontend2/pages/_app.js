import "@/styles/globals.css";
import Head from "next/head";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import UserProvider from "@/context/UserProvider";
import { ThemeProvider } from "@/context/Theme";
import { StepProvider } from "@/context/stepContext";
import TransactionProvider from "@/context/TransactionContext";

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>Geld - Smart Financial Tracker</title>
        <meta name="description" content="Track your daily expenses, monitor income, and take full control of your personal budget with Geld." />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="alternate icon" href="/favicon.ico" />
        <meta name="theme-color" content="#0166FF" />
      </Head>
      <UserProvider>
        <TransactionProvider>
          <ThemeProvider>
            <StepProvider>
              <Component {...pageProps} />
              <ToastContainer position="top-right" autoClose={3000} />
            </StepProvider>
          </ThemeProvider>
        </TransactionProvider>
      </UserProvider>
    </>
  );
}

