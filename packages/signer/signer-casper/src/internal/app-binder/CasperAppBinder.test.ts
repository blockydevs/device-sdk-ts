import {
  CallTaskInAppDeviceAction,
  CommandResultFactory,
  type DeviceManagementKit,
  type InternalApi,
  SendCommandInAppDeviceAction,
  UserInteractionRequired,
} from "@ledgerhq/device-management-kit";
import { Just, Nothing } from "purify-ts";
import { vi } from "vitest";

import { CasperAppBinder } from "@internal/app-binder/CasperAppBinder";
import { GetAddressCommand } from "@internal/app-binder/command/GetAddressCommand";
import { GetVersionCommand } from "@internal/app-binder/command/GetVersionCommand";
import { SignTransactionCommand } from "@internal/app-binder/command/SignTransactionCommand";
import { APP_NAME } from "@internal/app-binder/constants";

const DERIVATION_PATH = "44'/506'/0'/0/0";
const TRANSACTION = new Uint8Array([0x01, 0x02]);
const SESSION_ID = "test-session-id";
const EXPECTED_RESULT = { observable: {}, cancel: vi.fn() };

type ExecuteDeviceActionArgs = {
  sessionId: string;
  deviceAction: {
    input: {
      command: unknown;
      task: (internalApi: InternalApi) => Promise<unknown>;
      appName: string;
      requiredUserInteraction: UserInteractionRequired;
      skipOpenApp: boolean;
    };
  };
};

const makeBinder = () => {
  const executeDeviceAction = vi.fn().mockReturnValue(EXPECTED_RESULT);
  const dmk = { executeDeviceAction } as unknown as DeviceManagementKit;
  return { executeDeviceAction, binder: new CasperAppBinder(dmk, SESSION_ID) };
};

const getExecuteArgs = (executeDeviceAction: ReturnType<typeof vi.fn>) =>
  executeDeviceAction.mock.calls[0]![0] as ExecuteDeviceActionArgs;

describe("CasperAppBinder", () => {
  it("getAppConfig runs GetVersionCommand in the Casper app without user interaction", () => {
    // ARRANGE
    const { binder, executeDeviceAction } = makeBinder();

    // ACT
    const result = binder.getAppConfig({ skipOpenApp: true });

    // ASSERT
    const { sessionId, deviceAction } = getExecuteArgs(executeDeviceAction);
    expect(executeDeviceAction).toHaveBeenCalledTimes(1);
    expect(sessionId).toBe(SESSION_ID);
    expect(deviceAction).toBeInstanceOf(SendCommandInAppDeviceAction);
    expect(deviceAction.input.command).toBeInstanceOf(GetVersionCommand);
    expect(deviceAction.input.appName).toBe(APP_NAME);
    expect(deviceAction.input.requiredUserInteraction).toBe(
      UserInteractionRequired.None,
    );
    expect(deviceAction.input.skipOpenApp).toBe(true);
    expect(result).toBe(EXPECTED_RESULT);
  });

  it("getAddress runs GetAddressCommand and requires VerifyAddress when checkOnDevice is true", () => {
    // ARRANGE
    const { binder, executeDeviceAction } = makeBinder();
    const args = {
      derivationPath: DERIVATION_PATH,
      checkOnDevice: true,
      skipOpenApp: true,
    };

    // ACT
    const result = binder.getAddress(args);

    // ASSERT
    const { sessionId, deviceAction } = getExecuteArgs(executeDeviceAction);
    expect(executeDeviceAction).toHaveBeenCalledTimes(1);
    expect(sessionId).toBe(SESSION_ID);
    expect(deviceAction).toBeInstanceOf(SendCommandInAppDeviceAction);
    expect(deviceAction.input.command).toStrictEqual(
      new GetAddressCommand(args),
    );
    expect(deviceAction.input.appName).toBe(APP_NAME);
    expect(deviceAction.input.requiredUserInteraction).toBe(
      UserInteractionRequired.VerifyAddress,
    );
    expect(deviceAction.input.skipOpenApp).toBe(true);
    expect(result).toBe(EXPECTED_RESULT);
  });

  it("getAddress requires no interaction when checkOnDevice is false", () => {
    // ARRANGE
    const { binder, executeDeviceAction } = makeBinder();

    // ACT
    binder.getAddress({
      derivationPath: DERIVATION_PATH,
      checkOnDevice: false,
      skipOpenApp: false,
    });

    // ASSERT
    const { input } = getExecuteArgs(executeDeviceAction).deviceAction;
    expect(executeDeviceAction).toHaveBeenCalledTimes(1);
    expect(input.requiredUserInteraction).toBe(UserInteractionRequired.None);
    expect(input.skipOpenApp).toBe(false);
  });

  it("signTransaction runs a task in the Casper app requiring SignTransaction", () => {
    // ARRANGE
    const { binder, executeDeviceAction } = makeBinder();

    // ACT
    const result = binder.signTransaction({
      derivationPath: DERIVATION_PATH,
      transaction: TRANSACTION,
    });

    // ASSERT
    const { sessionId, deviceAction } = getExecuteArgs(executeDeviceAction);
    expect(executeDeviceAction).toHaveBeenCalledTimes(1);
    expect(sessionId).toBe(SESSION_ID);
    expect(deviceAction).toBeInstanceOf(CallTaskInAppDeviceAction);
    expect(deviceAction.input.appName).toBe(APP_NAME);
    expect(deviceAction.input.requiredUserInteraction).toBe(
      UserInteractionRequired.SignTransaction,
    );
    expect(deviceAction.input.skipOpenApp).toBe(false);
    expect(result).toBe(EXPECTED_RESULT);
  });

  it("signTransaction skips the app opening when skipOpenApp is true", () => {
    // ARRANGE
    const { binder, executeDeviceAction } = makeBinder();

    // ACT
    binder.signTransaction({
      derivationPath: DERIVATION_PATH,
      transaction: TRANSACTION,
      skipOpenApp: true,
    });

    // ASSERT
    const { input } = getExecuteArgs(executeDeviceAction).deviceAction;
    expect(executeDeviceAction).toHaveBeenCalledTimes(1);
    expect(input.skipOpenApp).toBe(true);
  });

  it("signTransaction task sends the path, then the transaction, and returns the signature", async () => {
    // ARRANGE
    const { binder, executeDeviceAction } = makeBinder();
    const signature = { r: "aa", s: "bb", v: 1 };
    const sendCommand = vi
      .fn()
      .mockResolvedValueOnce(CommandResultFactory({ data: Nothing }))
      .mockResolvedValueOnce(CommandResultFactory({ data: Just(signature) }));
    const internalApi = { sendCommand } as unknown as InternalApi;
    binder.signTransaction({
      derivationPath: DERIVATION_PATH,
      transaction: TRANSACTION,
    });

    // ACT
    const taskResult =
      await getExecuteArgs(executeDeviceAction).deviceAction.input.task(
        internalApi,
      );

    // ASSERT
    expect(sendCommand).toHaveBeenCalledTimes(2);
    expect(sendCommand).toHaveBeenNthCalledWith(
      1,
      new SignTransactionCommand({ derivationPath: DERIVATION_PATH }),
    );
    expect(sendCommand).toHaveBeenNthCalledWith(
      2,
      new SignTransactionCommand({ chunk: TRANSACTION, isLastChunk: true }),
    );
    expect(taskResult).toStrictEqual(CommandResultFactory({ data: signature }));
  });
});
