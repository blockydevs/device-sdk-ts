import { Container } from "inversify";

import { configModuleFactory } from "./configModule";
import { configTypes } from "./configTypes";

describe("configModuleFactory", () => {
  it("binds GetAppConfigUseCase", () => {
    // ARRANGE
    const container = new Container();

    // ACT
    container.loadSync(configModuleFactory());

    // ASSERT
    expect(container.isBound(configTypes.GetAppConfigUseCase)).toBe(true);
  });
});
