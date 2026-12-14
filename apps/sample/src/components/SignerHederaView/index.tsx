/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useMemo } from "react";
import { hexaStringToBuffer } from "@ledgerhq/device-management-kit";
import {
  type GetAppConfigDAError,
  type GetAppConfigDAIntermediateValue,
  type GetAppConfigDAOutput,
  type GetPublicKeyDAError,
  type GetPublicKeyDAIntermediateValue,
  type GetPublicKeyDAOutput,
  SignerHederaBuilder,
  type SignTransactionDAError,
  type SignTransactionDAIntermediateValue,
  type SignTransactionDAOutput,
} from "@ledgerhq/device-signer-kit-hedera";

import { DeviceActionsList } from "@/components/DeviceActionsView/DeviceActionsList";
import { type DeviceActionProps } from "@/components/DeviceActionsView/DeviceActionTester";
import { useDmk } from "@/providers/DeviceManagementKitProvider";

// The tester calls executeDeviceAction outside any error handler, so a throw
// there is unhandled: validateValues keeps Execute disabled on invalid hex.
const isNonEmptyHex = (value: string): boolean => {
  const buffer = hexaStringToBuffer(value);
  return buffer !== null && buffer.length > 0;
};

export const SignerHederaView: React.FC<{ sessionId: string }> = ({
  sessionId,
}) => {
  const dmk = useDmk();
  const signer = useMemo(
    () => new SignerHederaBuilder({ dmk, sessionId }).build(),
    [dmk, sessionId],
  );

  const deviceModelId = dmk.getConnectedDevice({ sessionId }).modelId;

  const deviceActions = useMemo<DeviceActionProps<any, any, any, any>[]>(
    () => [
      {
        title: "Get public key",
        description:
          "Perform all the actions necessary to get the Ed25519 public key of a key index from the device",
        executeDeviceAction: ({ keyIndex, checkOnDevice, skipOpenApp }) => {
          return signer.getPublicKey(keyIndex, { checkOnDevice, skipOpenApp });
        },
        initialValues: {
          keyIndex: 0,
          checkOnDevice: false,
          skipOpenApp: false,
        },
        deviceModelId,
      } satisfies DeviceActionProps<
        GetPublicKeyDAOutput,
        {
          keyIndex: number;
          checkOnDevice?: boolean;
          skipOpenApp?: boolean;
        },
        GetPublicKeyDAError,
        GetPublicKeyDAIntermediateValue
      >,
      {
        title: "Sign transaction",
        description:
          "Perform all the actions necessary to sign a Hedera transaction with the device. The transaction is the hex-encoded TransactionBody, at most 251 bytes.",
        executeDeviceAction: ({ keyIndex, transactionBody, skipOpenApp }) => {
          return signer.signTransaction(
            keyIndex,
            hexaStringToBuffer(transactionBody)!,
            { skipOpenApp },
          );
        },
        initialValues: {
          keyIndex: 0,
          transactionBody: "",
          skipOpenApp: false,
        },
        validateValues: ({ transactionBody }) => isNonEmptyHex(transactionBody),
        deviceModelId,
      } satisfies DeviceActionProps<
        SignTransactionDAOutput,
        {
          keyIndex: number;
          transactionBody: string;
          skipOpenApp?: boolean;
        },
        SignTransactionDAError,
        SignTransactionDAIntermediateValue
      >,
      {
        title: "Get app configuration",
        description:
          "Perform all the actions necessary to get the Hedera app configuration from the device",
        executeDeviceAction: ({ skipOpenApp }) => {
          return signer.getAppConfig({ skipOpenApp });
        },
        initialValues: {
          skipOpenApp: false,
        },
        deviceModelId,
      } satisfies DeviceActionProps<
        GetAppConfigDAOutput,
        { skipOpenApp?: boolean },
        GetAppConfigDAError,
        GetAppConfigDAIntermediateValue
      >,
    ],
    [deviceModelId, signer],
  );

  return (
    <DeviceActionsList title="Hedera Signer" deviceActions={deviceActions} />
  );
};
