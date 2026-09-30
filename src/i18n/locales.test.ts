import { describe, expect, it } from "vitest";
import en from "./locales/en.json";
import km from "./locales/km.json";
import zh from "./locales/zh.json";

/** Flattens nested translation keys, dropping i18next plural suffixes. */
function keys(node: object, prefix = ""): string[] {
  return Object.entries(node).flatMap(([key, value]) => {
    const path = `${prefix}${key.replace(/_(one|other)$/, "")}`;
    return typeof value === "object" && value !== null
      ? keys(value as object, `${path}.`)
      : [path];
  });
}

describe("public web translations", () => {
  const expected = [...new Set(keys(en.public))].sort();

  it.each([
    ["km", km],
    ["zh", zh],
  ])("%s has every public key English has", (_, locale) => {
    expect([...new Set(keys(locale.public))].sort()).toEqual(expected);
  });
});
