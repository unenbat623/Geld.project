import React, { useContext } from "react";
import Record from "@/components/record";
import { TransactionContext } from "@/context/TransactionContext";

const BottomSection = () => {
  const { transactions } = useContext(TransactionContext);
  return (
    <div className="w-full h-full bg-base-100 border-y-rounded rounded-t-xl">
      {transactions.map((transaction) => (
        <Record key={transaction.id} transaction={transaction} showActions />
      ))}
    </div>
  );
};

export default BottomSection;

