import {
  type DeviceManagementKit,
  type DeviceSessionId,
  UserInteractionRequired,
} from "@ledgerhq/device-management-kit";
import { vi } from "vitest";

import { DefaultSignerCasper } from "./DefaultSignerCasper";

const DERIVATION_PATH = "44'/506'/0'/0/0";
const SESSION_ID = "test-session-id" as DeviceSessionId;
const EXPECTED_RESULT = { observable: {}, cancel: vi.fn() };

const makeSigner = () => {
  const executeDeviceAction = vi.fn().mockReturnValue(EXPECTED_RESULT);
  const dmk = { executeDeviceAction } as unknown as DeviceManagementKit;
  return {
    executeDeviceAction,
    signer: new DefaultSignerCasper({ dmk, sessionId: SESSION_ID }),
  };
};

describe("DefaultSignerCasper", () => {
  it("getAppConfig runs one device action that opens the app", () => {
    // ARRANGE
    const { signer, executeDeviceAction } = makeSigner();

    // ACT
    const result = signer.getAppConfig();

    // ASSERT
    expect(executeDeviceAction).toHaveBeenCalledTimes(1);
    expect(executeDeviceAction.mock.calls[0]![0]).toMatchObject({
      deviceAction: { input: { skipOpenApp: false } },
    });
    expect(result).toBe(EXPECTED_RESULT);
  });

  it("getAddress runs one device action with the given options", () => {
    // ARRANGE
    const { signer, executeDeviceAction } = makeSigner();

    // ACT
    const result = signer.getAddress(DERIVATION_PATH, {
      checkOnDevice: true,
      skipOpenApp: true,
    });

    // ASSERT
    expect(executeDeviceAction).toHaveBeenCalledTimes(1);
    expect(executeDeviceAction.mock.calls[0]![0]).toMatchObject({
      deviceAction: {
        input: {
          requiredUserInteraction: UserInteractionRequired.VerifyAddress,
          skipOpenApp: true,
        },
      },
    });
    expect(result).toBe(EXPECTED_RESULT);
  });

  it("signTransaction runs one device action with the given options", () => {
    // ARRANGE
    const { signer, executeDeviceAction } = makeSigner();

    // ACT
    const result = signer.signTransaction(
      DERIVATION_PATH,
      new Uint8Array([0x01, 0x02]),
      { skipOpenApp: true },
    );

    // ASSERT
    expect(executeDeviceAction).toHaveBeenCalledTimes(1);
    expect(executeDeviceAction.mock.calls[0]![0]).toMatchObject({
      deviceAction: { input: { skipOpenApp: true } },
    });
    expect(result).toBe(EXPECTED_RESULT);
  });
});
