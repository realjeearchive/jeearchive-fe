import CryptoJS from 'crypto-js';

const ENCRYPTION_KEY = process.env.NEXT_PUBLIC_ENCRYPTION_KEY;
if (!ENCRYPTION_KEY && typeof window !== "undefined") console.error("NEXT_PUBLIC_ENCRYPTION_KEY is not set");

export const decryptData = <T>(encryptedString: string): T | null => {
  if (!ENCRYPTION_KEY) return null;

  // 1. Debug: Check if env var is loaded or falling back
  if (!encryptedString || typeof encryptedString !== 'string') {
    console.error("[Debug] Invalid input:", encryptedString);
    return null;
  }

  // 2. Debug: Check input format
  if (!encryptedString.includes(':')) {
    console.error("[Debug] Missing IV separator (:). Received:", encryptedString.substring(0, 50));
    return null;
  }

  try {
    const [ivHex, encryptedHex] = encryptedString.split(':');
    

    // 3. Parse components
    const iv = CryptoJS.enc.Hex.parse(ivHex);
    const encryptedCP = CryptoJS.enc.Hex.parse(encryptedHex);
    const key = CryptoJS.enc.Utf8.parse(ENCRYPTION_KEY);

    // 4. Decrypt
    const decrypted = CryptoJS.AES.decrypt(
      { ciphertext: encryptedCP } as CryptoJS.lib.CipherParams,
      key,
      {
        iv: iv,
        mode: CryptoJS.mode.CBC,
        padding: CryptoJS.pad.Pkcs7,
      }
    );

    // 5. Convert to UTF-8
    const decryptedString = decrypted.toString(CryptoJS.enc.Utf8);

    if (!decryptedString) {
      console.error("[Debug] Decryption result is empty. Possible causes: Wrong Key, Wrong IV, or Padding Mismatch.");
      return null;
    }

    
    // 6. Parse JSON
    return JSON.parse(decryptedString) as T;

  } catch (error) {
    console.error("[Debug] Decryption Logic Error:", error);
    return null;
  }
};