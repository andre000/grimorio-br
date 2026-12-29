import { describe, expect, it } from "vitest";
import { currentState } from "./navigation.ts";

describe("currentState", () => {
  it("marks the link to the page itself", () => {
    expect(currentState("/editoras/", "/editoras/")).toBe("page");
    expect(currentState("/editoras/", "/editoras")).toBe("page");
  });

  it("marks the section of an inner page", () => {
    expect(currentState("/editoras/", "/editoras/jambo/")).toBe("true");
  });

  it("treats the Works as part of the catalog search", () => {
    expect(currentState("/busca/", "/obras/mono/")).toBe("true");
    expect(currentState("/busca/", "/obras/")).toBe("true");
  });

  it("leaves other links unmarked", () => {
    expect(currentState("/editoras/", "/")).toBeUndefined();
    expect(currentState("/editoras/", "/pessoas/")).toBeUndefined();
  });
});
