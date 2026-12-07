import { SignerCasperBuilder } from ".";

describe("package root", () => {
  it("exports SignerCasperBuilder", () => {
    expect(SignerCasperBuilder).toBeTypeOf("function");
  });
});
