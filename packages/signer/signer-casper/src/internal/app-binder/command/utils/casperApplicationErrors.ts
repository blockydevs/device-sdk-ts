import {
  type CommandErrorArgs,
  type CommandErrors,
  DeviceExchangeError,
} from "@ledgerhq/device-management-kit";

export enum CasperErrorCodes {
  EXECUTION_ERROR = "6400",
  WRONG_LENGTH = "6700",
  EMPTY_BUFFER = "6982",
  OUTPUT_BUFFER_TOO_SMALL = "6983",
  DATA_INVALID = "6984",
  CONDITIONS_NOT_SATISFIED = "6985",
  COMMAND_NOT_ALLOWED = "6986",
  TX_NOT_INITIALIZED = "6987",
  BAD_KEY_HANDLE = "6a80",
  INVALID_P1_P2 = "6b00",
  INS_NOT_SUPPORTED = "6d00",
  CLA_NOT_SUPPORTED = "6e00",
  UNKNOWN = "6f00",
  SIGN_VERIFY_ERROR = "6f01",
  BUSY = "9001",
}

export const CASPER_APP_ERRORS: CommandErrors<CasperErrorCodes> = {
  [CasperErrorCodes.EXECUTION_ERROR]: { message: "Execution error" },
  [CasperErrorCodes.WRONG_LENGTH]: { message: "Wrong length" },
  [CasperErrorCodes.EMPTY_BUFFER]: { message: "Empty buffer" },
  [CasperErrorCodes.OUTPUT_BUFFER_TOO_SMALL]: {
    message: "Output buffer too small",
  },
  [CasperErrorCodes.DATA_INVALID]: { message: "Data is invalid" },
  [CasperErrorCodes.CONDITIONS_NOT_SATISFIED]: {
    message: "Conditions not satisfied",
  },
  [CasperErrorCodes.COMMAND_NOT_ALLOWED]: { message: "Command not allowed" },
  [CasperErrorCodes.TX_NOT_INITIALIZED]: { message: "Tx not initialized" },
  [CasperErrorCodes.BAD_KEY_HANDLE]: { message: "Bad key handle" },
  [CasperErrorCodes.INVALID_P1_P2]: { message: "P1 or P2 invalid" },
  [CasperErrorCodes.INS_NOT_SUPPORTED]: { message: "INS not supported" },
  [CasperErrorCodes.CLA_NOT_SUPPORTED]: { message: "CLA not supported" },
  [CasperErrorCodes.UNKNOWN]: { message: "Unknown error" },
  [CasperErrorCodes.SIGN_VERIFY_ERROR]: { message: "Sign/verify error" },
  [CasperErrorCodes.BUSY]: { message: "Busy" },
};

export class CasperAppCommandError extends DeviceExchangeError<CasperErrorCodes> {
  constructor(args: CommandErrorArgs<CasperErrorCodes>) {
    super({ tag: "CasperAppCommandError", ...args });
  }
}

export const CasperAppCommandErrorFactory = (
  args: CommandErrorArgs<CasperErrorCodes>,
) => new CasperAppCommandError(args);
