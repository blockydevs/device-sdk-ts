import {
  CommandResultFactory,
  hexaStringToBuffer,
  type InternalApi,
  InvalidArgumentError,
  InvalidStatusWordError,
} from "@ledgerhq/device-management-kit";
import { Just, Nothing } from "purify-ts";
import { vi } from "vitest";

import { type SignTransactionCommand } from "@internal/app-binder/command/SignTransactionCommand";
import {
  CasperAppCommandError,
  CasperErrorCodes,
} from "@internal/app-binder/command/utils/casperApplicationErrors";
import { SignTransactionTask } from "@internal/app-binder/task/SignTransactionTask";

const DERIVATION_PATH = "44'/506'/0'/0/0";
const INIT_APDU = hexaStringToBuffer(
  "11020000142c000080fa010080000000800000000000000000",
);
const APDU_HEADER_LENGTH = 5;
const P1_OFFSET = 2;

const SIGNATURE = { r: "aa", s: "bb", v: 1 };
const SIGNATURE_RESULT = CommandResultFactory({ data: SIGNATURE });
const EMPTY_REPLY = CommandResultFactory({ data: Nothing });
const SIGNATURE_REPLY = CommandResultFactory({ data: Just(SIGNATURE) });
const REJECTED_REPLY = CommandResultFactory({
  error: new CasperAppCommandError({
    errorCode: CasperErrorCodes.COMMAND_NOT_ALLOWED,
    message: "Command not allowed",
  }),
});

const makeTransaction = (length: number) => {
  return new Uint8Array(length).map((_, i) => i % 251);
};

const TRANSACTION = makeTransaction(600);

const runTask = async (transaction: Uint8Array, ...replies: unknown[]) => {
  const sendCommand = vi.fn();
  replies.forEach((reply) => sendCommand.mockResolvedValueOnce(reply));
  const task = new SignTransactionTask(
    { sendCommand } as unknown as InternalApi,
    { transaction, derivationPath: DERIVATION_PATH },
  );

  const result = await task.run();
  const sentApdus = sendCommand.mock.calls.map(([command]) => {
    return (command as SignTransactionCommand).getApdu().getRawApdu();
  });

  return { result, sentApdus };
};

describe("SignTransactionTask", () => {
  it("sends the path in INIT, then 250-byte ADD chunks and the remainder in LAST", async () => {
    // ACT
    const run = await runTask(
      TRANSACTION,
      EMPTY_REPLY,
      EMPTY_REPLY,
      EMPTY_REPLY,
      SIGNATURE_REPLY,
    );

    // ASSERT
    expect(run.result).toStrictEqual(SIGNATURE_RESULT);
    expect(run.sentApdus).toStrictEqual([
      INIT_APDU,
      new Uint8Array([
        0x11,
        0x02,
        0x01,
        0x00,
        250,
        ...TRANSACTION.slice(0, 250),
      ]),
      new Uint8Array([
        0x11,
        0x02,
        0x01,
        0x00,
        250,
        ...TRANSACTION.slice(250, 500),
      ]),
      new Uint8Array([0x11, 0x02, 0x02, 0x00, 100, ...TRANSACTION.slice(500)]),
    ]);
  });

  it("sends a transaction of exactly 250 bytes in one LAST chunk", async () => {
    // ARRANGE
    const transaction = makeTransaction(250);

    // ACT
    const run = await runTask(transaction, EMPTY_REPLY, SIGNATURE_REPLY);

    // ASSERT
    expect(run.result).toStrictEqual(SIGNATURE_RESULT);
    expect(run.sentApdus).toStrictEqual([
      INIT_APDU,
      new Uint8Array([0x11, 0x02, 0x02, 0x00, 250, ...transaction]),
    ]);
  });

  it("streams a transaction larger than the 16384-byte flash buffer of the app", async () => {
    // ARRANGE
    const transaction = makeTransaction(20_000);
    const addReplies = new Array<unknown>(79).fill(EMPTY_REPLY);

    // ACT
    const run = await runTask(
      transaction,
      EMPTY_REPLY,
      ...addReplies,
      SIGNATURE_REPLY,
    );

    // ASSERT
    expect(run.result).toStrictEqual(SIGNATURE_RESULT);
    const [initApdu, ...chunkApdus] = run.sentApdus;
    expect(initApdu).toStrictEqual(INIT_APDU);
    expect(chunkApdus.map((apdu) => apdu[P1_OFFSET])).toStrictEqual([
      ...new Array<number>(79).fill(0x01),
      0x02,
    ]);
    expect(
      chunkApdus.every((apdu) => apdu.length === APDU_HEADER_LENGTH + 250),
    ).toBe(true);
    expect(
      Uint8Array.from(
        chunkApdus.flatMap((apdu) => [...apdu.slice(APDU_HEADER_LENGTH)]),
      ),
    ).toStrictEqual(transaction);
  });

  it("returns the INIT error and sends no chunk", async () => {
    // ACT
    const run = await runTask(TRANSACTION, REJECTED_REPLY);

    // ASSERT
    expect(run.result).toBe(REJECTED_REPLY);
    expect(run.sentApdus).toHaveLength(1);
  });

  it("stops at the first chunk that fails and returns its error", async () => {
    // ACT
    const run = await runTask(
      TRANSACTION,
      EMPTY_REPLY,
      EMPTY_REPLY,
      REJECTED_REPLY,
    );

    // ASSERT
    expect(run.result).toBe(REJECTED_REPLY);
    expect(run.sentApdus).toHaveLength(3);
  });

  it("returns an error and sends nothing when the transaction is empty", async () => {
    // ACT
    const run = await runTask(new Uint8Array());

    // ASSERT
    expect(run.result).toStrictEqual(
      CommandResultFactory({
        error: new InvalidArgumentError("Transaction is empty"),
      }),
    );
    expect(run.sentApdus).toHaveLength(0);
  });

  it("returns an error when the LAST chunk returns no signature", async () => {
    // ACT
    const run = await runTask(makeTransaction(10), EMPTY_REPLY, EMPTY_REPLY);

    // ASSERT
    expect(run.result).toStrictEqual(
      CommandResultFactory({
        error: new InvalidStatusWordError("No signature returned"),
      }),
    );
  });
});
