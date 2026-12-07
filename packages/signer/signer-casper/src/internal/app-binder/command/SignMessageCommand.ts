import { SignTransactionCommand } from "./SignTransactionCommand";

// The app signs a message with the chunk protocol and the signature layout of a transaction.
export class SignMessageCommand extends SignTransactionCommand {
  override readonly name: string = "SignMessage";

  protected override readonly ins: number = 0x03;
}
