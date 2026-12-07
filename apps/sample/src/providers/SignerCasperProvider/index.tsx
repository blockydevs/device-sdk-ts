"use client";

import React, {
  createContext,
  type PropsWithChildren,
  useContext,
  useEffect,
  useState,
} from "react";
import { useSelector } from "react-redux";
import {
  type SignerCasper,
  SignerCasperBuilder,
} from "@ledgerhq/device-signer-kit-casper";

import { useDmk } from "@/providers/DeviceManagementKitProvider";
import { selectSelectedSessionId } from "@/state/sessions/selectors";

type SignerCasperContextType = {
  signer: SignerCasper | null;
};

const initialState: SignerCasperContextType = {
  signer: null,
};

const SignerCasperContext =
  createContext<SignerCasperContextType>(initialState);

export const SignerCasperProvider: React.FC<PropsWithChildren> = ({
  children,
}) => {
  const dmk = useDmk();
  const sessionId = useSelector(selectSelectedSessionId);

  const [signer, setSigner] = useState<SignerCasper | null>(null);

  useEffect(() => {
    if (!sessionId || !dmk) {
      setSigner(null);
      return;
    }

    const newSigner = new SignerCasperBuilder({
      dmk,
      sessionId,
    }).build();
    setSigner(newSigner);
  }, [dmk, sessionId]);

  return (
    <SignerCasperContext.Provider
      value={{
        signer,
      }}
    >
      {children}
    </SignerCasperContext.Provider>
  );
};

export const useSignerCasper = (): SignerCasper | null => {
  return useContext(SignerCasperContext).signer;
};
