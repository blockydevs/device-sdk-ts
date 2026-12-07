import { hexaStringToBuffer } from "@ledgerhq/device-management-kit";

import { SignMessageCommand } from "./SignMessageCommand";

const ENCODED_PATH = "2c000080fa010080000000800000000000000000";

const lastChunkCommand = new SignMessageCommand({
  chunk: new Uint8Array([0xde, 0xad, 0xbe, 0xef]),
  isLastChunk: true,
});

describe("SignMessageCommand", () => {
  it("is named SignMessage", () => {
    // ASSERT
    expect(lastChunkCommand.name).toBe("SignMessage");
  });

  it("builds the INIT chunk on INS 0x03 with the path alone", () => {
    // ACT
    const apdu = new SignMessageCommand({
      derivationPath: "44'/506'/0'/0/0",
    }).getApdu();

    // ASSERT
    expect(apdu.getRawApdu()).toStrictEqual(
      hexaStringToBuffer(`1103000014${ENCODED_PATH}`),
    );
  });

  it("builds the LAST chunk on INS 0x03 with the message bytes", () => {
    // ACT
    const apdu = lastChunkCommand.getApdu();

    // ASSERT
    expect(apdu.getRawApdu()).toStrictEqual(
      hexaStringToBuffer("1103020004deadbeef"),
    );
  });
});
