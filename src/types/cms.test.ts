import { describe, expect, it } from "vitest";
import { parseCards, parseGallery } from "./cms";

describe("parseCards", () => {
  it("parses the JSON array the admin editor stores", () => {
    const value = JSON.stringify([
      { icon: "Phone", title: "Call us", description: "Weekdays only." },
      { icon: "Mail", title: "Email us", description: "Any time." },
    ]);

    expect(parseCards(value)).toEqual([
      { icon: "Phone", title: "Call us", description: "Weekdays only." },
      { icon: "Mail", title: "Email us", description: "Any time." },
    ]);
  });

  it("returns an empty list for blank, malformed or non-array values", () => {
    expect(parseCards(undefined)).toEqual([]);
    expect(parseCards(null)).toEqual([]);
    expect(parseCards("")).toEqual([]);
    expect(parseCards("not json")).toEqual([]);
    expect(parseCards('{"icon":"Phone"}')).toEqual([]);
  });

  it("coerces missing or wrongly typed card properties to empty strings", () => {
    const value = JSON.stringify([{ icon: 7, title: "Only a title" }]);

    expect(parseCards(value)).toEqual([
      { icon: "", title: "Only a title", description: "" },
    ]);
  });

  it("drops entries with nothing to render", () => {
    const value = JSON.stringify([
      null,
      { icon: "Phone" },
      { icon: "Mail", title: "Email us", description: "" },
    ]);

    expect(parseCards(value)).toEqual([
      { icon: "Mail", title: "Email us", description: "" },
    ]);
  });
});

describe("parseGallery", () => {
  it("splits a pipe-joined value and trims blanks", () => {
    expect(parseGallery(" a.png | b.png ||")).toEqual(["a.png", "b.png"]);
    expect(parseGallery(undefined)).toEqual([]);
  });
});
