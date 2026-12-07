import { vi } from "vitest";

import { type CasperAppBinder } from "@internal/app-binder/CasperAppBinder";

import { GetAppConfigUseCase } from "./GetAppConfigUseCase";

describe("GetAppConfigUseCase", () => {
  it("opens the app and returns the binder result", () => {
    // ARRANGE
    const expectedResult = { observable: {}, cancel: vi.fn() };
    const getAppConfig = vi.fn().mockReturnValue(expectedResult);
    const appBinder = { getAppConfig } as unknown as CasperAppBinder;
    const useCase = new GetAppConfigUseCase(appBinder);

    // ACT
    const result = useCase.execute();

    // ASSERT
    expect(getAppConfig).toHaveBeenCalledTimes(1);
    expect(getAppConfig).toHaveBeenCalledWith({ skipOpenApp: false });
    expect(result).toBe(expectedResult);
  });
});
