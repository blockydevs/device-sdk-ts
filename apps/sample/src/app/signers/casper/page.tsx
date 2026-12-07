"use client";
import React from "react";

import { SessionIdWrapper } from "@/components/SessionIdWrapper";
import { SignerCasperView } from "@/components/SignerCasperView";

const Signer: React.FC = () => {
  return <SessionIdWrapper ChildComponent={SignerCasperView} />;
};

export default Signer;
