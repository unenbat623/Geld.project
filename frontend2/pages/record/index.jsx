import React from "react";
import Navbar from "@/components/navbar";
import RecordInfo from "@/components/recordForm/RecordInfo";

const Record = () => {
  return (
    <div className="min-h-screen bg-slate-100">
      <Navbar />
      <RecordInfo />
    </div>
  );
};

export default Record;

