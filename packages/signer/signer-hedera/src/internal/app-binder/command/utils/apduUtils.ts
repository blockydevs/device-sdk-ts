import { HederaInvalidInputError } from "@api/model/HederaInvalidInputError";

import { APDU_SECTION_LENGTH } from "./apduHeaderUtils";

const MAX_KEY_INDEX = 0xffffffff;

// The app reads the key index as a little-endian uint32, while ApduBuilder.add32BitUIntToData is big-endian only.
export const encodeKeyIndex = (keyIndex: number): Uint8Array => {
  if (!Number.isInteger(keyIndex) || keyIndex < 0 || keyIndex > MAX_KEY_INDEX) {
    throw new HederaInvalidInputError(
      "KEY_INDEX",
      `Invalid Hedera key index ${keyIndex}, expected an unsigned 32-bit integer`,
    );
  }
  const bytes = new Uint8Array(APDU_SECTION_LENGTH.KEY_INDEX);
  new DataView(bytes.buffer).setUint32(0, keyIndex, true);
  return bytes;
};
