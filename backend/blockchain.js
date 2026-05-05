import { createHash } from "node:crypto";

export class Block {
  constructor(index, timestamp, transactions, previousHash = "") {
    this.index = index;
    this.timestamp = timestamp;
    this.transactions = transactions;
    this.previousHash = previousHash;
    this.nonce = 0;
    this.merkleRoot = this.calculateMerkleRoot();
    this.hash = this.calculateHash();
    this.validator = "NexusPay Validator Node";
  }

  calculateMerkleRoot() {
    if (!this.transactions || this.transactions.length === 0) return "0".repeat(64);
    const txIds = this.transactions.map((tx) => tx.id || tx);
    return createHash("sha256").update(txIds.join("|")).digest("hex");
  }

  calculateHash() {
    return createHash("sha256")
      .update(
        this.index +
          this.previousHash +
          this.timestamp +
          JSON.stringify(this.transactions) +
          this.nonce +
          this.merkleRoot
      )
      .digest("hex");
  }

  mineBlock(difficulty) {
    // Simple Proof of Work
    const target = Array(difficulty + 1).join("0");
    while (this.hash.substring(0, difficulty) !== target) {
      this.nonce++;
      this.hash = this.calculateHash();
    }
    console.log(`Block mined: ${this.hash}`);
  }
}

export class Blockchain {
  constructor(difficulty = 2) {
    this.chain = [this.createGenesisBlock()];
    this.difficulty = difficulty;
  }

  createGenesisBlock() {
    return new Block(0, Date.now(), [], "0".repeat(64));
  }

  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  addBlock(newBlock) {
    newBlock.previousHash = this.getLatestBlock().hash;
    // Mine the block to satisfy the difficulty
    newBlock.mineBlock(this.difficulty);
    this.chain.push(newBlock);
  }

  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      // Check if hash is mathematically valid
      if (currentBlock.hash !== currentBlock.calculateHash()) {
        return false;
      }

      // Check if it properly links to the previous block
      if (currentBlock.previousHash !== previousBlock.hash) {
        return false;
      }
    }
    return true;
  }
}
