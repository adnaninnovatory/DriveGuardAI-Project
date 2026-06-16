import * as Crypto from "expo-crypto";

export const sha256 = async (text) => {
  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    text
  );
};