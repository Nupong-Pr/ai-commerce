import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "./auth";

describe("loginSchema", () => {
  it("accepts a valid email + password", () => {
    const r = loginSchema.safeParse({ email: "a@b.com", password: "x" });
    expect(r.success).toBe(true);
  });

  it("rejects a bad email", () => {
    const r = loginSchema.safeParse({ email: "nope", password: "x" });
    expect(r.success).toBe(false);
  });

  it("rejects an empty password", () => {
    const r = loginSchema.safeParse({ email: "a@b.com", password: "" });
    expect(r.success).toBe(false);
  });
});

describe("registerSchema", () => {
  it("accepts valid input and trims the name", () => {
    const r = registerSchema.safeParse({
      name: "  Nok  ",
      email: "nok@example.com",
      password: "supersecret",
    });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.name).toBe("Nok");
  });

  it("rejects a password shorter than 8 chars", () => {
    const r = registerSchema.safeParse({
      name: "Nok",
      email: "nok@example.com",
      password: "short",
    });
    expect(r.success).toBe(false);
  });

  it("rejects a blank name", () => {
    const r = registerSchema.safeParse({
      name: "   ",
      email: "nok@example.com",
      password: "supersecret",
    });
    expect(r.success).toBe(false);
  });
});
