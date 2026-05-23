import { Transaction, Block, FraudReport, FraudFactor } from './types';

// ===== CRYPTO UTILITIES =====
async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

function generateId(): string {
  return 'tx_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

function generateWalletAddress(): string {
  const chars = '0123456789abcdef';
  let addr = '0x';
  for (let i = 0; i < 40; i++) addr += chars[Math.floor(Math.random() * 16)];
  return addr;
}

// ===== BLOCKCHAIN SERVICE =====
export class BlockchainService {
  private chain: Block[] = [];
  private pendingTransactions: string[] = [];
  private difficulty = 2;

  constructor() {
    this.createGenesisBlock();
  }

  private async createGenesisBlock() {
    const genesis: Block = {
      index: 0,
      timestamp: Date.now() - 86400000,
      transactions: [],
      previousHash: '0'.repeat(64),
      hash: '',
      nonce: 0,
      merkleRoot: '0'.repeat(64),
      validator: generateWalletAddress(),
    };
    genesis.hash = await this.calculateHash(genesis);
    this.chain.push(genesis);
  }

  async calculateHash(block: Omit<Block, 'hash'>): Promise<string> {
    const data = `${block.index}${block.timestamp}${JSON.stringify(block.transactions)}${block.previousHash}${block.nonce}`;
    return sha256(data);
  }

  async calculateMerkleRoot(txIds: string[]): Promise<string> {
    if (txIds.length === 0) return '0'.repeat(64);
    if (txIds.length === 1) return sha256(txIds[0]);
    const hashes: string[] = [];
    for (const id of txIds) hashes.push(await sha256(id));
    let level = hashes;
    while (level.length > 1) {
      const next: string[] = [];
      for (let i = 0; i < level.length; i += 2) {
        const left = level[i];
        const right = level[i + 1] || left;
        next.push(await sha256(left + right));
      }
      level = next;
    }
    return level[0];
  }

  async mineBlock(transactions: string[]): Promise<Block> {
    const previousBlock = this.chain[this.chain.length - 1];
    const merkleRoot = await this.calculateMerkleRoot(transactions);
    const block: Block = {
      index: previousBlock.index + 1,
      timestamp: Date.now(),
      transactions,
      previousHash: previousBlock.hash,
      hash: '',
      nonce: 0,
      merkleRoot,
      validator: generateWalletAddress(),
    };

    let hash = await this.calculateHash(block);
    const target = '0'.repeat(this.difficulty);
    while (!hash.startsWith(target)) {
      block.nonce++;
      hash = await this.calculateHash(block);
      if (block.nonce > 10000) break; // Safety limit for simulation
    }
    block.hash = hash;
    this.chain.push(block);
    return block;
  }

  addTransaction(txId: string) {
    this.pendingTransactions.push(txId);
  }

  async processPendingTransactions(): Promise<Block | null> {
    if (this.pendingTransactions.length === 0) return null;
    const block = await this.mineBlock([...this.pendingTransactions]);
    this.pendingTransactions = [];
    return block;
  }

  getChain(): Block[] { return [...this.chain]; }
  getLatestBlock(): Block { return this.chain[this.chain.length - 1]; }
  getPendingCount(): number { return this.pendingTransactions.length; }

  async validateChain(): Promise<boolean> {
    for (let i = 1; i < this.chain.length; i++) {
      const current = this.chain[i];
      const previous = this.chain[i - 1];
      if (current.previousHash !== previous.hash) return false;
      const { hash, ...blockWithoutHash } = current;
      const recalculated = await this.calculateHash(blockWithoutHash);
      if (hash !== recalculated) return false;
    }
    return true;
  }
}

// ===== FRAUD DETECTION SERVICE (ML Simulation) =====
export class FraudDetectionService {
  private transactionHistory: Transaction[] = [];
  private modelVersion = 'v3.2.1-LSTM-Ensemble';

  analyzeTransaction(tx: Transaction, allTransactions: Transaction[]): FraudReport {
    this.transactionHistory = allTransactions;
    const factors: FraudFactor[] = [];
    let totalScore = 0;

    // Factor 1: Amount analysis
    const avgAmount = this.getAverageAmount();
    const amountRatio = avgAmount > 0 ? tx.amount / avgAmount : 1;
    const amountRisk = amountRatio > 5 ? 'high' : amountRatio > 2 ? 'medium' : 'low';
    const amountWeight = amountRatio > 5 ? 35 : amountRatio > 2 ? 15 : 5;
    factors.push({
      name: 'Amount Anomaly Detection',
      weight: amountWeight,
      value: `₹${tx.amount.toLocaleString()} (${amountRatio.toFixed(1)}x avg)`,
      risk: amountRisk,
    });
    totalScore += amountWeight;

    // Factor 2: Frequency analysis
    const recentTxCount = this.getRecentTransactionCount(5 * 60 * 1000);
    const freqRisk = recentTxCount > 5 ? 'high' : recentTxCount > 3 ? 'medium' : 'low';
    const freqWeight = recentTxCount > 5 ? 25 : recentTxCount > 3 ? 12 : 3;
    factors.push({
      name: 'Transaction Frequency',
      weight: freqWeight,
      value: `${recentTxCount} txns in 5 min`,
      risk: freqRisk,
    });
    totalScore += freqWeight;

    // Factor 3: Time analysis
    const hour = new Date(tx.timestamp).getHours();
    const isOddHour = hour >= 0 && hour <= 5;
    const timeWeight = isOddHour ? 20 : 2;
    factors.push({
      name: 'Time Pattern Analysis',
      weight: timeWeight,
      value: `${hour}:00 ${isOddHour ? '(Unusual hours)' : '(Normal hours)'}`,
      risk: isOddHour ? 'high' : 'low',
    });
    totalScore += timeWeight;

    // Factor 4: New recipient
    const isNewRecipient = !allTransactions.some(t => t.receiver === tx.receiver && t.id !== tx.id);
    const recipientWeight = isNewRecipient ? (tx.amount > 1000 ? 15 : 6) : 2;
    const recipientRisk = isNewRecipient && tx.amount > 1000 ? 'medium' : 'low';
    factors.push({
      name: 'Recipient Trust Score',
      weight: recipientWeight,
      value: isNewRecipient ? (tx.amount > 1000 ? 'New recipient' : 'New recipient (low value)') : 'Known recipient',
      risk: recipientRisk,
    });
    totalScore += recipientWeight;

    // Factor 5: Device fingerprint
    const deviceWeight = Math.random() > 0.98 ? 12 : 1;
    factors.push({
      name: 'Device Fingerprint Match',
      weight: deviceWeight,
      value: deviceWeight > 10 ? 'Partial mismatch' : 'Verified device',
      risk: deviceWeight > 10 ? 'high' : 'low',
    });
    totalScore += deviceWeight;

    // Factor 6: Velocity check
    const dailyTotal = this.getDailyTotal();
    const velocityRisk = dailyTotal + tx.amount > 100000 ? 'high' : dailyTotal + tx.amount > 50000 ? 'medium' : 'low';
    const velocityWeight = dailyTotal + tx.amount > 100000 ? 20 : dailyTotal + tx.amount > 50000 ? 10 : 2;
    factors.push({
      name: 'Daily Velocity Check',
      weight: velocityWeight,
      value: `₹${(dailyTotal + tx.amount).toLocaleString()} today`,
      risk: velocityRisk,
    });
    totalScore += velocityWeight;

    const normalizedScore = Math.min(Math.round(totalScore / 1.35), 100);
    const recommendation = normalizedScore > 70 ? 'block' : normalizedScore > 40 ? 'verify' : 'allow';

    return {
      transactionId: tx.id,
      score: normalizedScore,
      factors,
      recommendation,
      timestamp: Date.now(),
      mlModel: this.modelVersion,
    };
  }

  private getAverageAmount(): number {
    if (this.transactionHistory.length === 0) return 1000;
    const sum = this.transactionHistory.reduce((s, t) => s + t.amount, 0);
    return sum / this.transactionHistory.length;
  }

  private getRecentTransactionCount(windowMs: number): number {
    const now = Date.now();
    return this.transactionHistory.filter(t => now - t.timestamp < windowMs).length;
  }

  private getDailyTotal(): number {
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    return this.transactionHistory
      .filter(t => t.timestamp >= todayStart.getTime() && t.type === 'sent')
      .reduce((s, t) => s + t.amount, 0);
  }
}

// ===== OFFLINE LEDGER SERVICE =====
const OFFLINE_KEY = 'securepay_offline_ledger';
const ENCRYPTED_PREFIX = 'ENC::AES256::';

export class OfflineLedgerService {
  static encrypt(data: string): string {
    // Simulated AES-256 encryption (base64 encoding for demo)
    return ENCRYPTED_PREFIX + btoa(unescape(encodeURIComponent(data)));
  }

  static decrypt(data: string): string {
    if (!data.startsWith(ENCRYPTED_PREFIX)) return data;
    const encoded = data.slice(ENCRYPTED_PREFIX.length);
    return decodeURIComponent(escape(atob(encoded)));
  }

  static saveTransaction(tx: Transaction): void {
    const existing = this.getOfflineTransactions();
    existing.push({ ...tx, encrypted: true, isOffline: true });
    const encrypted = this.encrypt(JSON.stringify(existing));
    localStorage.setItem(OFFLINE_KEY, encrypted);
  }

  static getOfflineTransactions(): Transaction[] {
    const data = localStorage.getItem(OFFLINE_KEY);
    if (!data) return [];
    try {
      const decrypted = this.decrypt(data);
      return JSON.parse(decrypted);
    } catch {
      return [];
    }
  }

  static clearSyncedTransactions(ids: string[]): void {
    const existing = this.getOfflineTransactions();
    const remaining = existing.filter(tx => !ids.includes(tx.id));
    if (remaining.length === 0) {
      localStorage.removeItem(OFFLINE_KEY);
    } else {
      const encrypted = this.encrypt(JSON.stringify(remaining));
      localStorage.setItem(OFFLINE_KEY, encrypted);
    }
  }

  static getOfflineCount(): number {
    return this.getOfflineTransactions().length;
  }
}

// ===== SYNC SERVICE =====
export class SyncService {
  private blockchain: BlockchainService;
  private syncLog: SyncLogEntry[] = [];
  private isSyncing = false;

  constructor(blockchain: BlockchainService) {
    this.blockchain = blockchain;
  }

  async syncTransaction(tx: Transaction): Promise<{ success: boolean; block?: Block }> {
    this.isSyncing = true;
    this.addLog(tx.id, 'syncing', 'Starting sync to blockchain...');

    // Simulate network delay
    await new Promise(r => setTimeout(r, 800));
    this.addLog(tx.id, 'syncing', 'Validating transaction signature...');

    await new Promise(r => setTimeout(r, 600));
    this.addLog(tx.id, 'syncing', 'Submitting to smart contract...');

    this.blockchain.addTransaction(tx.id);
    await new Promise(r => setTimeout(r, 1000));
    this.addLog(tx.id, 'syncing', 'Mining block...');

    const block = await this.blockchain.processPendingTransactions();
    if (block) {
      this.addLog(tx.id, 'completed', `Confirmed in block #${block.index}`);
      this.isSyncing = false;
      return { success: true, block };
    }

    this.addLog(tx.id, 'failed', 'Sync failed');
    this.isSyncing = false;
    return { success: false };
  }

  async syncAllOffline(): Promise<{ synced: number; failed: number }> {
    const offlineTxs = OfflineLedgerService.getOfflineTransactions();
    let synced = 0, failed = 0;
    const syncedIds: string[] = [];

    for (const tx of offlineTxs) {
      const result = await this.syncTransaction(tx);
      if (result.success) {
        synced++;
        syncedIds.push(tx.id);
      } else {
        failed++;
      }
    }

    OfflineLedgerService.clearSyncedTransactions(syncedIds);
    return { synced, failed };
  }

  private addLog(txId: string, status: string, message: string) {
    this.syncLog.push({ txId, status, message, timestamp: Date.now() });
  }

  getSyncLog(): SyncLogEntry[] { return [...this.syncLog]; }
  getIsSyncing(): boolean { return this.isSyncing; }
}

export interface SyncLogEntry {
  txId: string;
  status: string;
  message: string;
  timestamp: number;
}

// ===== UTILITY EXPORTS =====
export { generateId, generateWalletAddress };
