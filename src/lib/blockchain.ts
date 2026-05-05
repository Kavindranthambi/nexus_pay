import { SecureQRPayload } from "./qrCrypto";

export interface Block {
  index: number;
  prevHash: string;
  timestamp: number;
  transactions: SecureQRPayload[];
  nonce: number;
  hash: string;
}

/**
 * Generates a SHA-256 hash for a given string using Web Crypto API.
 */
export async function calculateHash(text: string): Promise<string> {
  const msgUint8 = new TextEncoder().encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Computes the hash for a block based on its contents.
 */
export async function getBlockHash(block: Omit<Block, 'hash'>): Promise<string> {
  const { index, prevHash, timestamp, transactions, nonce } = block;
  const content = `${index}${prevHash}${timestamp}${JSON.stringify(transactions)}${nonce}`;
  return await calculateHash(content);
}

/**
 * Creates a new block with a simple Proof-of-Work (mining).
 * Difficulty is kept low (e.g., hash starting with '00') for mobile performance.
 */
export async function createAndMineBlock(
  transactions: SecureQRPayload[],
  prevHash: string,
  index: number,
  difficulty: number = 2
): Promise<Block> {
  let nonce = 0;
  let timestamp = Date.now();
  let hash = "";
  const target = "0".repeat(difficulty);

  while (true) {
    const block = { index, prevHash, timestamp, transactions, nonce };
    hash = await getBlockHash(block);
    if (hash.startsWith(target)) {
      return { ...block, hash };
    }
    nonce++;
    // Yield to the event loop occasionally to prevent freezing the UI thread
    if (nonce % 100 === 0) {
      await new Promise(resolve => setTimeout(resolve, 0));
    }
  }
}

/**
 * Verifies a block's integrity.
 */
export async function isBlockValid(block: Block, prevBlock?: Block): Promise<boolean> {
  // 1. Check if the block's hash is correct
  const { hash, ...blockData } = block;
  const calculatedHash = await getBlockHash(blockData);
  if (hash !== calculatedHash) return false;

  // 2. Check if it correctly chains to the previous block
  if (prevBlock && block.prevHash !== prevBlock.hash) return false;

  // 3. Verify signatures of all transactions in the block
  // (In a full implementation, we'd import verifyQRPayload here)
  
  return true;
}
