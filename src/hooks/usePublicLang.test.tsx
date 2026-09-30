import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import i18n from "../i18n";
import { toPublicLang, usePublicLang } from "./usePublicLang";

describe("toPublicLang", () => {
  it.each([
    ["en", "en"],
    ["km", "km"],
    ["zh", "zh"],
    ["zh-CN", "zh"],
    ["KM", "km"],
    ["fr", "en"],
    ["", "en"],
    [undefined, "en"],
  ])("maps %s to %s", (language, expected) => {
    expect(toPublicLang(language)).toBe(expected);
  });
});

describe("usePublicLang", () => {
  afterEach(async () => {
    await act(() => i18n.changeLanguage("en"));
  });

  it("follows the language switcher", async () => {
    const { result } = renderHook(() => usePublicLang());
    expect(result.current).toBe("en");

    await act(() => i18n.changeLanguage("km"));
    expect(result.current).toBe("km");
  });
});
