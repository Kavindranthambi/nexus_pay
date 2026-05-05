export interface QRPayload {
  upiId: string;
  name: string;
  amount?: number;
  nonce: string;
  timestamp: number;
}

import { saveKey, getKey } from "./db";

export interface SecureQRPayload extends QRPayload {
  signature: string; // Base64 ECDSA signature
}

// In a real production app, these keys are stored in Capacitor Native Biometric / iOS Secure Enclave.
// For this implementation, we generate standard WebCrypto keys dynamically.
let cachedKeyPair: CryptoKeyPair | null = null;

export async function getOrCreateKeys(): Promise<CryptoKeyPair> {
  if (cachedKeyPair) return cachedKeyPair;
  
  // 1. Try to load from IndexedDB
  const persisted = await getKey("device-key-pair");
  if (persisted) {
    cachedKeyPair = persisted as CryptoKeyPair;
    return cachedKeyPair;
  }

  // 2. Generate new if not found
  cachedKeyPair = await window.crypto.subtle.generateKey(
    {
      name: "ECDSA",
      namedCurve: "P-256",
    },
    true,
    ["sign", "verify"]
  );

  // 3. Persist for future use
  await saveKey("device-key-pair", cachedKeyPair);
  
  return cachedKeyPair;
}

/**
 * Digitally signs the QR payload using the device's private key.
 * Prevents attackers from modifying the amount or destination UPI ID.
 */
export async function signQRPayload(payload: QRPayload): Promise<string> {
  const keys = await getOrCreateKeys();
  const encoder = new TextEncoder();
  const data = encoder.encode(JSON.stringify(payload));
  
  const signatureBuffer = await window.crypto.subtle.sign(
    {
      name: "ECDSA",
      hash: { name: "SHA-256" },
    },
    keys.privateKey,
    data
  );
  
  // Convert ArrayBuffer to Base64
  const signatureArray = Array.from(new Uint8Array(signatureBuffer));
  return btoa(String.fromCharCode.apply(null, signatureArray));
}

/**
 * Verifies the signature of the scanned QR code.
 * Also enforces time-based expiration to prevent Replay Attacks.
 */
export async function verifyQRPayload(securePayload: SecureQRPayload, publicKey: CryptoKey): Promise<boolean> {
  const { signature, ...payload } = securePayload;
  
  // 1. Prevent replay attacks (QR valid for exactly 5 minutes)
  if (Date.now() - payload.timestamp > 5 * 60 * 1000) {
      throw new Error("QR Code Expired. Please ask the sender to refresh.");
  }

  // 2. Verify Cryptographic Signature
  const encoder = new TextEncoder();
  const data = encoder.encode(JSON.stringify(payload));
  
  const signatureString = atob(signature);
  const signatureArray = new Uint8Array(signatureString.length);
  for (let i = 0; i < signatureString.length; i++) {
    signatureArray[i] = signatureString.charCodeAt(i);
  }
  
  return await window.crypto.subtle.verify(
    {
      name: "ECDSA",
      hash: { name: "SHA-256" },
    },
    publicKey,
    signatureArray,
    data
  );
}

/**
 * Generates the final Base64 string that will be rendered into the QR image.
 */
export async function generateSecureQRString(upiId: string, name: string, amount?: number): Promise<string> {
    const payload: QRPayload = {
        upiId,
        name,
        amount,
        nonce: crypto.randomUUID(), // Prevent duplicate signatures
        timestamp: Date.now()
    };
    const signature = await signQRPayload(payload);
    const securePayload: SecureQRPayload = { ...payload, signature };
    
    // Prefix with our custom protocol scheme
    return `nexuspay://${btoa(JSON.stringify(securePayload))}`;
}

/**
 * Decodes the raw string scanned by the camera.
 */
export function parseSecureQRString(qrString: string): SecureQRPayload {
    if (!qrString || typeof qrString !== 'string') {
        throw new Error("Invalid scan data. Expected a text string.");
    }

    if (!qrString.startsWith('nexuspay://')) {
        throw new Error("Unsupported QR format. This is not a secure NexusPay code.");
    }

    const base64Payload = qrString.replace('nexuspay://', '');
    try {
        const decoded = atob(base64Payload);
        const payload = JSON.parse(decoded);
        
        // Basic schema validation
        if (!payload.upiId || !payload.signature) {
          throw new Error("Incomplete payload data.");
        }
        
        return payload as SecureQRPayload;
    } catch (e) {
        console.error("QR Decode Error:", e);
        throw new Error("Failed to decode secure QR data. The code may be corrupted.");
    }
}
