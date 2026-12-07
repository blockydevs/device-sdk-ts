import {
  CommandResultFactory,
  type InternalApi,
} from "@ledgerhq/device-management-kit";
import { vi } from "vitest";

import { SignTransactionCommand } from "@internal/app-binder/command/SignTransactionCommand";
import { SignTransactionTask } from "@internal/app-binder/task/SignTransactionTask";

describe("SignTransactionTask", () => {
  it("sends one SignTransactionCommand with its arguments and returns the result", async () => {
    // ARRANGE
    const commandResult = CommandResultFactory({
      data: { r: "aa", s: "bb", v: 1 },
    });
    const sendCommand = vi.fn().mockResolvedValue(commandResult);
    const api = { sendCommand } as unknown as InternalApi;
    const args = {
      derivationPath: "44'/506'/0'/0/0",
      transaction: new Uint8Array([0x01, 0x02]),
    };
    const task = new SignTransactionTask(api, args);

    // ACT
    const result = await task.run();

    // ASSERT
    expect(sendCommand).toHaveBeenCalledTimes(1);
    expect(sendCommand).toHaveBeenCalledWith(new SignTransactionCommand(args));
    expect(result).toBe(commandResult);
  });
});
