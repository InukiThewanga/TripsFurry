// src/utils/encryption.js
import CryptoJS from "crypto-js";

// Encrypt file (e.g., image, video, audio) content before upload
export const encryptFile = (arrayBuffer, secretKey) => {
  const wordArray = CryptoJS.lib.WordArray.create(arrayBuffer);
  const encrypted = CryptoJS.AES.encrypt(wordArray, secretKey).toString();
  return encrypted;
};

// Decrypt file content before display (e.g., image src)
export const decryptToBase64 = (ciphertext, secretKey) => {
  const decrypted = CryptoJS.AES.decrypt(ciphertext, secretKey);
  const typedArray = convertWordArrayToUint8Array(decrypted);
  const blob = new Blob([typedArray]);
  return URL.createObjectURL(blob);
};

// Utility: Convert CryptoJS WordArray to Uint8Array
const convertWordArrayToUint8Array = (wordArray) => {
  const words = wordArray.words;
  const sigBytes = wordArray.sigBytes;
  const u8Array = new Uint8Array(sigBytes);
  for (let i = 0; i < sigBytes; i++) {
    u8Array[i] = (words[i >>> 2] >>> (24 - (i % 4) * 8)) & 0xff;
  }
  return u8Array;
};