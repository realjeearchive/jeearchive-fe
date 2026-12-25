import { describe, it, expect, beforeEach, vi } from "vitest";
import CryptoJS from "crypto-js";

const TEST_KEY = "0123456789abcdef0123456789abcdef";

const encrypt = (plain: unknown) => {
  const iv = CryptoJS.lib.WordArray.random(16);
  const key = CryptoJS.enc.Utf8.parse(TEST_KEY);
  const encrypted = CryptoJS.AES.encrypt(JSON.stringify(plain), key, {
    iv,
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  return `${iv.toString(CryptoJS.enc.Hex)}:${encrypted.ciphertext.toString(CryptoJS.enc.Hex)}`;
};

describe("decryptData", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_ENCRYPTION_KEY", TEST_KEY);
  });

  it("decrypts a valid AES-CBC payload back to its original object", async () => {
    const { decryptData } = await import("../decrypt");
    const ciphertext = encrypt({ hello: "world", n: 42 });
    expect(decryptData(ciphertext)).toEqual({ hello: "world", n: 42 });
  });

  it("returns null when the encryption key is not set", async () => {
    vi.stubEnv("NEXT_PUBLIC_ENCRYPTION_KEY", "");
    const { decryptData } = await import("../decrypt");
    expect(decryptData("anything")).toBeNull();
  });

  it("returns null for a non-string input", async () => {
    const { decryptData } = await import("../decrypt");
    expect(decryptData(null as never)).toBeNull();
  });

  it("returns null when the IV separator is missing", async () => {
    const { decryptData } = await import("../decrypt");
    expect(decryptData("not-encrypted-data")).toBeNull();
  });

  it("returns null when decryption produces garbage that isn't valid JSON", async () => {
    const { decryptData } = await import("../decrypt");
    const wrongKeyCiphertext = (() => {
      const iv = CryptoJS.lib.WordArray.random(16);
      const key = CryptoJS.enc.Utf8.parse("ffffffffffffffffffffffffffffffff");
      const encrypted = CryptoJS.AES.encrypt(JSON.stringify({ a: 1 }), key, {
        iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      });
      return `${iv.toString(CryptoJS.enc.Hex)}:${encrypted.ciphertext.toString(CryptoJS.enc.Hex)}`;
    })();
    expect(decryptData(wrongKeyCiphertext)).toBeNull();
  });
});
