import { type DeviceManagementKit } from "@ledgerhq/device-management-kit";
import { vi } from "vitest";

import { SignerCasperBuilder } from "@api/SignerCasperBuilder";
import { DefaultSignerCasper } from "@internal/DefaultSignerCasper";

describe("SignerCasperBuilder", () => {
  it("should build a SignerCasper instance", () => {
    // ARRANGE
    const dmk = {} as DeviceManagementKit;
    const sessionId = "test-session-id";
    const builder = new SignerCasperBuilder({ dmk, sessionId });

    // ACT
    const signer = builder.build();

    // ASSERT
    expect(signer).toBeInstanceOf(DefaultSignerCasper);
  });

  it("should bind the signer to the given dmk and session", () => {
    // ARRANGE
    const executeDeviceAction = vi.fn();
    const dmk = { executeDeviceAction } as unknown as DeviceManagementKit;
    const sessionId = "test-session-id";
    const signer = new SignerCasperBuilder({ dmk, sessionId }).build();

    // ACT
    signer.getAppConfig();

    // ASSERT
    expect(executeDeviceAction).toHaveBeenCalledTimes(1);
    expect(executeDeviceAction).toHaveBeenCalledWith(
      expect.objectContaining({ sessionId }),
    );
  });
});
