import { HederaInvalidInputError } from "@api/model/HederaInvalidInputError";

import { encodeKeyIndex } from "./apduUtils";

describe("encodeKeyIndex", () => {
  it("should encode the key index as a little-endian uint32", () => {
    expect(encodeKeyIndex(0x01020304)).toStrictEqual(
      new Uint8Array([0x04, 0x03, 0x02, 0x01]),
    );
  });

  it("should encode the largest uint32", () => {
    expect(encodeKeyIndex(0xffffffff)).toStrictEqual(
      new Uint8Array([0xff, 0xff, 0xff, 0xff]),
    );
  });

  it.each([-1, 1.5, 0x100000000, Number.NaN])(
    "should refuse %s with a KEY_INDEX input error",
    (keyIndex) => {
      expect(() => encodeKeyIndex(keyIndex)).toThrow(
        expect.objectContaining({
          _tag: "HederaInvalidInputError",
          reason: "KEY_INDEX",
        }),
      );
      expect(() => encodeKeyIndex(keyIndex)).toThrow(HederaInvalidInputError);
    },
  );
});
