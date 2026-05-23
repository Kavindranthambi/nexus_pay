import { createServer } from "node:http";
import { randomUUID, createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createReadStream } from "node:fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.join(__dirname, "data");
const statePath = path.join(dataDir, "app-state.json");
const distDir = path.join(__dirname, "..", "dist");
const PORT = Number(process.env.PORT || 8081);

mkdirSync(dataDir, { recursive: true });

// MIME type mapping
const mimeTypes = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".svg": "image/svg+xml",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
  ".eot": "application/vnd.ms-fontobject",
  ".webmanifest": "application/manifest+json",
};

function serveFile(res, filePath) {
  try {
    if (!existsSync(filePath)) {
      return false;
    }

    const stat = statSync(filePath);
    if (!stat.isFile()) {
      return false;
    }

    const ext = path.extname(filePath).toLowerCase();
    const mimeType = mimeTypes[ext] || "application/octet-stream";

    res.writeHead(200, {
      "Content-Type": mimeType,
      "Content-Length": stat.size,
      "Cache-Control": ext === ".html" ? "no-cache" : "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "X-Frame-Options": "DENY",
      "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
    });

    createReadStream(filePath).pipe(res);
    return true;
  } catch {
    return false;
  }
}

function maskPhone(phone) {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return phone;
  return `+91 ••••• •${digits.slice(-3)}`;
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function createBlockHash(input) {
  return createHash("sha256").update(input).digest("hex");
}

function createSeedState() {
  const now = Date.now();
  const user = {
    id: "usr_nexus_001",
    name: "Alex Marshall",
    phone: "+91 98765 00482",
    upiId: "alex@nexuspay",
    avatar: "AM",
    bankName: "HDFC Bank",
    accountNumber: "**** 4421",
    ifsc: "HDFC0001188",
    balance: 12450.8,
    level: 4,
    biometricEnabled: true,
    transactionPinEnabled: true,
    twoFactorEnabled: true,
    marketingNotifications: false,
    displayLanguage: "English",
    profileCompletion: 92,
  };

  const contacts = [
    {
      id: "cnt_sarah",
      name: "Sarah",
      phone: "+91 98450 00121",
      upiId: "sarah@upi",
      avatar: "https://i.pravatar.cc/100?img=32",
      handle: "@Sarah",
      recent: true,
    },
    {
      id: "cnt_david",
      name: "David",
      phone: "+91 98450 00122",
      upiId: "david@upi",
      avatar: "https://i.pravatar.cc/100?img=12",
      handle: "@David",
      recent: true,
    },
    {
      id: "cnt_elena",
      name: "Elena",
      phone: "+91 98450 00123",
      upiId: "elena@upi",
      avatar: "https://i.pravatar.cc/100?img=47",
      handle: "@Elena",
      recent: true,
    },
    {
      id: "cnt_marcus",
      name: "Marcus",
      phone: "+91 98450 00124",
      upiId: "marcus@upi",
      avatar: "https://i.pravatar.cc/100?img=59",
      handle: "@Marcus",
      recent: false,
    },
    {
      id: "cnt_arjun",
      name: "Arjun Malhotra",
      phone: "+91 98450 00125",
      upiId: "arjun@upi",
      avatar: "https://i.pravatar.cc/100?img=15",
      handle: "@Arjun",
      recent: false,
    },
    {
      id: "cnt_james",
      name: "James Doe",
      phone: "+91 98450 00126",
      upiId: "james@upi",
      avatar: "https://i.pravatar.cc/100?img=19",
      handle: "@James",
      recent: false,
    },
  ];

  const blocks = [
    {
      index: 0,
      timestamp: now - 3 * 86400000,
      transactions: [],
      previousHash: "0".repeat(64),
      hash: createBlockHash("genesis"),
      nonce: 0,
      merkleRoot: "0".repeat(64),
      validator: "NexusPay Genesis",
    },
  ];

  const transactions = [
    {
      id: "txn_starbucks_001",
      sender: user.upiId,
      senderName: user.name,
      receiver: "starbucks@upi",
      receiverName: "Starbucks Coffee",
      amount: 12.5,
      timestamp: now - 2 * 3600000,
      type: "sent",
      status: "completed",
      upiId: "starbucks@upi",
      method: "upi",
      note: "Coffee",
      mentionHandle: null,
      blockHash: "blk_001",
      blockNumber: 1,
      fraudScore: 12,
      riskLevel: "low",
      isOffline: false,
      encrypted: false,
      localChainProof: null,
    },
    {
      id: "txn_market_002",
      sender: user.upiId,
      senderName: user.name,
      receiver: "localmarket@upi",
      receiverName: "Local Supermarket",
      amount: 48.2,
      timestamp: now - 18 * 3600000,
      type: "sent",
      status: "completed",
      upiId: "localmarket@upi",
      method: "qr",
      note: "Groceries",
      mentionHandle: null,
      blockHash: "blk_001",
      blockNumber: 1,
      fraudScore: 18,
      riskLevel: "low",
      isOffline: false,
      encrypted: false,
      localChainProof: null,
    },
    {
      id: "txn_unknown_003",
      sender: user.upiId,
      senderName: user.name,
      receiver: "unknown@upi",
      receiverName: "Unknown Payee",
      amount: 500,
      timestamp: now - 36 * 3600000,
      type: "sent",
      status: "flagged",
      upiId: "unknown@upi",
      method: "upi",
      note: "Pending review",
      mentionHandle: "@James",
      blockHash: null,
      blockNumber: null,
      fraudScore: 82,
      riskLevel: "high",
      isOffline: false,
      encrypted: false,
      localChainProof: null,
    },
    {
      id: "txn_metro_004",
      sender: user.upiId,
      senderName: user.name,
      receiver: "metro@offline",
      receiverName: "Metro Transit Fare",
      amount: 45,
      timestamp: now - 6 * 3600000,
      type: "sent",
      status: "syncing",
      upiId: "metro@offline",
      method: "nfc",
      note: "Offline metro tap",
      mentionHandle: null,
      blockHash: null,
      blockNumber: null,
      fraudScore: 14,
      riskLevel: "low",
      isOffline: true,
      encrypted: true,
      localChainProof: {
        queuedAt: now - 6 * 3600000,
        localLedgerId: "local_ledger_001",
      },
    },
  ];

  blocks.push(makeBlock(blocks[0], transactions.slice(0, 2)));

  const fraudAlerts = [
    {
      id: "alert_001",
      transactionId: "txn_unknown_003",
      title: "High Risk Detected",
      message: "Significant anomalies found in this transaction pattern.",
      amount: 1250,
      receiverName: "James Doe",
      score: 91,
      severity: "high",
      reasons: [
        "Unusual location",
        "Atypical timing",
        "New payee relationship",
      ],
      recommendedActions: [
        "Confirm payee identity over a separate secure channel.",
        "Verify account details before retrying.",
        "Do not proceed if payment was not initiated by you.",
      ],
      createdAt: now - 90 * 60000,
    },
  ];

  const offlineQueue = transactions
    .filter((tx) => tx.isOffline)
    .map((tx) => ({
      id: tx.id,
      receiverName: tx.receiverName,
      amount: tx.amount,
      queuedAt: tx.timestamp,
      method: tx.method,
      riskLevel: tx.riskLevel,
    }));

  return {
    auth: {
      otpCode: Math.floor(100000 + Math.random() * 900000).toString(),
      requestedAt: null,
      verifiedAt: null,
      token: null,
    },
    user,
    contacts,
    transactions,
    blocks,
    fraudAlerts,
    offlineQueue,
    qrProfiles: [
      {
        id: "qr_demo_001",
        upiId: "merchant@nexuspay",
        merchantName: "NexusPay Cafe",
        amount: 249,
        note: "Cappuccino Combo",
      },
    ],
  };
}

function makeBlock(previousBlock, transactionBatch) {
  const txIds = transactionBatch.map((tx) => tx.id);
  const merkleRoot = createBlockHash(txIds.join("|"));
  const content = `${previousBlock.hash}:${JSON.stringify(txIds)}:${Date.now()}`;
  return {
    index: previousBlock.index + 1,
    timestamp: Date.now(),
    transactions: txIds,
    previousHash: previousBlock.hash,
    hash: createBlockHash(content),
    nonce: Math.floor(Math.random() * 10000),
    merkleRoot,
    validator: "NexusPay Validator",
  };
}

function loadState() {
  if (!existsSync(statePath)) {
    const seed = createSeedState();
    writeFileSync(statePath, JSON.stringify(seed, null, 2));
    return seed;
  }

  try {
    return JSON.parse(readFileSync(statePath, "utf8"));
  } catch {
    const seed = createSeedState();
    writeFileSync(statePath, JSON.stringify(seed, null, 2));
    return seed;
  }
}

let state = loadState();

function saveState(nextState = state) {
  state = nextState;
  writeFileSync(statePath, JSON.stringify(state, null, 2));
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PATCH,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  });
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => {
      data += chunk;
      if (data.length > 1_000_000) {
        reject(new Error("Body too large"));
      }
    });
    req.on("end", () => {
      if (!data) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(data));
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function getAuthUser(req) {
  const token = req.headers.authorization?.replace("Bearer ", "");
  if (!token || token !== state.auth.token) return null;
  return state.user;
}

function buildHomeSummary() {
  const recentTransactions = [...state.transactions]
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 5);

  return {
    user: state.user,
    balance: {
      available: state.user.balance,
      formatted: formatCurrency(state.user.balance),
      deltaPercent: "+2.4%",
      accountNumberMasked: state.user.accountNumber,
      verified: true,
    },
    quickActions: [
      { id: "send", label: "Send" },
      { id: "receive", label: "Receive" },
      { id: "scan", label: "Scan QR" },
      { id: "offline", label: "Offline Pay" },
    ],
    recentTransactions,
    security: {
      mlReady: true,
      activeAlerts: state.fraudAlerts.filter((alert) => alert.severity === "high").length,
      queuedOfflineTransactions: state.offlineQueue.length,
    },
  };
}

import { FraudDetectionML } from "./ml.js";

const mlModel = new FraudDetectionML();

function analyzeRisk(amount, hour, receiverHistoryCount) {
  // Use the ML model to get a prediction based on amount, hour, and payee history
  const mlResult = mlModel.predict(amount, hour, receiverHistoryCount);
  // Apply conservative, rule-based overrides for critical conditions:
  const result = {
    score: mlResult.score,
    riskLevel: mlResult.riskLevel,
    recommendation: mlResult.recommendation,
    reasons: Array.isArray(mlResult.reasons) ? [...mlResult.reasons] : [],
  };

  // Block transfers that happen in unwanted hours when amount is non-trivial
  const UNWANTED_HOUR_MAX = 5; // 0-5 considered unusual
  // Preferred thresholds: block mid-sized transfers during odd hours and high-value transfers
  const UNWANTED_HOUR_MIN_AMOUNT = 2000; // amounts >= ₹2,000 during unwanted hours should be blocked
  const ABSOLUTE_BLOCK_AMOUNT = 25000; // any transfer above ₹25,000 should be blocked

  if ((hour <= UNWANTED_HOUR_MAX && amount >= UNWANTED_HOUR_MIN_AMOUNT) || amount > ABSOLUTE_BLOCK_AMOUNT) {
    result.score = Math.max(result.score, 95);
    result.riskLevel = "high";
    result.recommendation = "block";
    if (hour <= UNWANTED_HOUR_MAX && amount >= UNWANTED_HOUR_MIN_AMOUNT) result.reasons.push("Transaction occurs during unusual hours and amount exceeds safe threshold");
    if (amount > ABSOLUTE_BLOCK_AMOUNT) result.reasons.push("Amount exceeds absolute block threshold");
  }

  return result;
}

function buildTransactionDetail(tx) {
  return {
    ...tx,
    paymentDetails: {
      recipient: tx.receiverName,
      dateTime: new Date(tx.timestamp).toISOString(),
      paymentMode: tx.method,
      bankAccount: state.user.bankName,
      upiId: tx.upiId,
    },
    securityAnalysis: {
      score: tx.fraudScore,
      riskLevel: tx.riskLevel,
      verifiedModel: "NexusPay ML v2.4",
      summary:
        tx.riskLevel === "high"
          ? "This transaction pattern is unusual and should be reviewed."
          : "This transaction matches your historical payment behavior.",
    },
    localChainProof: tx.localChainProof,
  };
}

const server = createServer(async (req, res) => {
  const requestUrl = new URL(req.url || "/", `http://${req.headers.host}`);
  const { pathname, searchParams } = requestUrl;

  if (req.method === "OPTIONS") {
    sendJson(res, 204, {});
    return;
  }

  try {
    // Serve API routes
    if (pathname.startsWith("/api/")) {
      if (req.method === "GET" && pathname === "/api/health") {
        sendJson(res, 200, {
          status: "ok",
          service: "nexuspay-api",
          timestamp: new Date().toISOString(),
        });
        return;
      }

      if (req.method === "POST" && pathname === "/api/auth/request-otp") {
        const body = await parseBody(req);
        state.auth.otpCode = Math.floor(100000 + Math.random() * 900000).toString();
        state.auth.requestedAt = Date.now();
        saveState();
        
        console.log("-----------------------------------------");
        console.log(`NEW OTP REQUEST FOR ${body.phone || state.user.phone}`);
        console.log(`CODE: ${state.auth.otpCode}`);
        console.log("-----------------------------------------");

        sendJson(res, 200, {
          success: true,
          phone: body.phone || state.user.phone,
          maskedPhone: maskPhone(body.phone || state.user.phone),
          otpHint: "OTP sent! Check your device (or server logs for demo).",
          expiresInSeconds: 90,
        });
        return;
      }

      if (req.method === "POST" && pathname === "/api/auth/verify-otp") {
        const body = await parseBody(req);
        // Allow random OTP OR backdoor 123456 for demo/biometric simulation
        if (body.otp !== state.auth.otpCode && body.otp !== "123456") {
          sendJson(res, 401, { success: false, message: "Invalid OTP" });
          return;
        }

        state.auth.verifiedAt = Date.now();
        state.auth.token = `token_${randomUUID()}`;
        saveState();
        sendJson(res, 200, {
          success: true,
          token: state.auth.token,
          user: state.user,
        });
        return;
      }

      if (!pathname.startsWith("/api/auth")) {
        const authUser = getAuthUser(req);
        if (!authUser) {
          sendJson(res, 401, { success: false, message: "Unauthorized" });
          return;
        }
      }

      if (req.method === "GET" && pathname === "/api/bootstrap") {
        sendJson(res, 200, {
          home: buildHomeSummary(),
          contacts: state.contacts,
          activity: state.transactions,
          fraudAlerts: state.fraudAlerts,
          offlineQueue: state.offlineQueue,
          blocks: state.blocks,
          profile: state.user,
        });
        return;
      }

      if (req.method === "GET" && pathname === "/api/home") {
        sendJson(res, 200, buildHomeSummary());
        return;
      }

      if (req.method === "GET" && pathname === "/api/contacts") {
        const recentOnly = searchParams.get("recent") === "true";
        const contacts = recentOnly ? state.contacts.filter((contact) => contact.recent) : state.contacts;
        sendJson(res, 200, contacts);
        return;
      }

      if (req.method === "GET" && pathname === "/api/mentions") {
        const query = (searchParams.get("q") || "").toLowerCase();
        const matches = state.contacts.filter((contact) => {
          if (!query) return true;
          return (
            contact.name.toLowerCase().includes(query) ||
            contact.handle.toLowerCase().includes(query) ||
            contact.upiId.toLowerCase().includes(query)
          );
        });
        sendJson(
          res,
          200,
          matches.map((contact) => ({
            id: contact.id,
            handle: contact.handle,
            name: contact.name,
            upiId: contact.upiId,
          })),
        );
        return;
      }

      if (req.method === "GET" && pathname === "/api/activity") {
        const filter = searchParams.get("filter") || "all";
        let items = [...state.transactions].sort((a, b) => b.timestamp - a.timestamp);
        if (filter === "online") items = items.filter((tx) => !tx.isOffline);
        if (filter === "offline") items = items.filter((tx) => tx.isOffline);
        if (filter === "pending") items = items.filter((tx) => tx.status !== "completed");
        sendJson(res, 200, items);
        return;
      }

      if (req.method === "GET" && pathname === "/api/transactions") {
        sendJson(res, 200, [...state.transactions].sort((a, b) => b.timestamp - a.timestamp));
        return;
      }

      if (req.method === "GET" && pathname.startsWith("/api/transactions/")) {
        const id = pathname.split("/").pop();
        const transaction = state.transactions.find((tx) => tx.id === id);
        if (!transaction) {
          sendJson(res, 404, { success: false, message: "Transaction not found" });
          return;
        }
        sendJson(res, 200, buildTransactionDetail(transaction));
        return;
      }

      if (req.method === "POST" && pathname === "/api/security/assess") {
        const body = await parseBody(req);
        const amount = Number(body.amount) || 0;
        const receiver = body.receiver || "";
        const hour = new Date().getHours();
        const receiverHistoryCount = state.transactions.filter((tx) => tx.receiver === receiver).length;
        
        const risk = analyzeRisk(amount, hour, receiverHistoryCount);
        sendJson(res, 200, {
          success: true,
          ...risk,
          confidence: "98.2%",
          timestamp: Date.now()
        });
        return;
      }

      if (req.method === "POST" && pathname === "/api/payments/send") {
        const body = await parseBody(req);
        const amount = Number(body.amount);
        if (!body.receiver || !body.receiverName || !Number.isFinite(amount) || amount <= 0) {
          sendJson(res, 400, { success: false, message: "receiver, receiverName, and valid amount are required" });
          return;
        }

        const hour = new Date().getHours();
        const receiverHistoryCount = state.transactions.filter((tx) => tx.receiver === body.receiver).length;
        const risk = analyzeRisk(amount, hour, receiverHistoryCount);
        // If ML recommends blocking this transaction, reject immediately
        if (risk.recommendation === "block") {
          // Do not persist the blocked transaction; return explicit 403 with reasons
          sendJson(res, 403, {
            success: false,
            message: "Transaction blocked due to high fraud risk",
            fraudCheck: risk,
          });
          return;
        }
        const isOffline = Boolean(body.isOffline);
        const status =
          isOffline ? "syncing" : risk.recommendation === "block" ? "flagged" : "completed";

        const transaction = {
          id: `txn_${randomUUID().slice(0, 8)}`,
          sender: state.user.upiId,
          senderName: state.user.name,
          receiver: body.receiver,
          receiverName: body.receiverName,
          amount,
          timestamp: Date.now(),
          type: "sent",
          status,
          upiId: body.receiver,
          method: body.method || "upi",
          note: body.note || "",
          mentionHandle: body.mentionHandle || null,
          blockHash: null,
          blockNumber: null,
          fraudScore: risk.score,
          riskLevel: risk.riskLevel,
          isOffline,
          encrypted: isOffline,
          localChainProof: isOffline
            ? {
                queuedAt: Date.now(),
                localLedgerId: `local_${randomUUID().slice(0, 8)}`,
              }
            : null,
        };

        if (isOffline) {
          state.offlineQueue.unshift({
            id: transaction.id,
            receiverName: transaction.receiverName,
            amount: transaction.amount,
            queuedAt: transaction.timestamp,
            method: transaction.method,
            riskLevel: transaction.riskLevel,
          });
        } else if (status === "completed") {
          const block = makeBlock(state.blocks[state.blocks.length - 1], [transaction]);
          transaction.blockHash = block.hash;
          transaction.blockNumber = block.index;
          state.blocks.push(block);
          state.user.balance = Number((state.user.balance - amount).toFixed(2));
        } else {
          state.fraudAlerts.unshift({
            id: `alert_${randomUUID().slice(0, 8)}`,
            transactionId: transaction.id,
            title: "High Risk Detected",
            message: "The transaction has been flagged by the ML fraud system.",
            amount: transaction.amount,
            receiverName: transaction.receiverName,
            score: transaction.fraudScore,
            severity: transaction.riskLevel,
            reasons: risk.reasons,
            recommendedActions: [
              "Review payee identity.",
              "Verify account details.",
              "Confirm this payment was initiated by you.",
            ],
            createdAt: Date.now(),
          });
        }

        state.transactions.unshift(transaction);
        saveState();
        sendJson(res, 201, {
          success: true,
          transaction,
          fraudCheck: risk,
        });
        return;
      }

      if (req.method === "POST" && pathname === "/api/payments/scan") {
        const body = await parseBody(req);
        const qrData = body.qrData || "merchant@nexuspay|NexusPay Cafe|249|Cappuccino Combo";
        const [upiId, merchantName, amount, note] = qrData.split("|");
        sendJson(res, 200, {
          success: true,
          upiId,
          merchantName,
          amount: Number(amount),
          note,
        });
        return;
      }

      if (req.method === "POST" && pathname === "/api/wallet/topup") {
        const body = await parseBody(req);
        const amount = Number(body.amount);
        const note = body.note || "Wallet top-up";
        if (!Number.isFinite(amount) || amount <= 0) {
          sendJson(res, 400, { success: false, message: "Valid top-up amount is required" });
          return;
        }

        state.user.balance = Number((state.user.balance + amount).toFixed(2));
        const topupTransaction = {
          id: `txn_topup_${randomUUID().slice(0, 8)}`,
          sender: "system@nexuspay",
          senderName: "NexusPay Wallet",
          receiver: state.user.upiId,
          receiverName: state.user.name,
          amount,
          timestamp: Date.now(),
          type: "received",
          status: "completed",
          upiId: state.user.upiId,
          method: "wallet",
          note,
          mentionHandle: null,
          blockHash: null,
          blockNumber: null,
          fraudScore: 0,
          riskLevel: "low",
          isOffline: false,
          encrypted: false,
          localChainProof: null,
        };

        state.transactions.unshift(topupTransaction);
        saveState();
        sendJson(res, 200, {
          success: true,
          balance: state.user.balance,
          transaction: topupTransaction,
        });
        return;
      }

      if (req.method === "GET" && pathname === "/api/offline/queue") {
        sendJson(res, 200, state.offlineQueue);
        return;
      }

      if (req.method === "POST" && pathname === "/api/offline/sync") {
        const body = await parseBody(req);
        const incomingOffline = Array.isArray(body.transactions) ? body.transactions : [];
        let synced = 0;

        for (const payload of incomingOffline) {
          if (!payload || !payload.id || !payload.receiver) continue;

          const transaction = {
            id: payload.id,
            sender: state.user.upiId,
            senderName: state.user.name,
            receiver: payload.receiver,
            receiverName: payload.receiverName || payload.receiver,
            amount: Number(payload.amount || 0),
            timestamp: Number(payload.timestamp || payload.queuedAt || Date.now()),
            type: "sent",
            status: "completed",
            upiId: payload.receiver,
            method: payload.method || "blockchain",
            note: payload.note || "Offline transfer",
            mentionHandle: null,
            blockHash: null,
            blockNumber: null,
            fraudScore: Number(payload.fraudScore || 0),
            riskLevel: payload.riskLevel || "low",
            isOffline: false,
            encrypted: false,
            localChainProof: null,
          };

          const block = makeBlock(state.blocks[state.blocks.length - 1], [transaction]);
          state.blocks.push(block);
          transaction.blockHash = block.hash;
          transaction.blockNumber = block.index;
          state.user.balance = Number((state.user.balance - transaction.amount).toFixed(2));
          state.transactions.unshift(transaction);
          synced += 1;
        }

        const queueIds = new Set(state.offlineQueue.map((item) => item.id));
        state.transactions = state.transactions.map((tx) => {
          if (!queueIds.has(tx.id)) return tx;
          const block = makeBlock(state.blocks[state.blocks.length - 1], [tx]);
          state.blocks.push(block);
          state.user.balance = Number((state.user.balance - tx.amount).toFixed(2));
          synced += 1;
          return {
            ...tx,
            status: "completed",
            isOffline: false,
            encrypted: false,
            blockHash: block.hash,
            blockNumber: block.index,
          };
        });

        state.offlineQueue = [];
        saveState();
        sendJson(res, 200, {
          success: true,
          synced,
          remaining: state.offlineQueue.length,
          balance: state.user.balance,
        });
        return;
      }

      if (req.method === "GET" && pathname === "/api/blocks") {
        sendJson(res, 200, state.blocks);
        return;
      }

      if (req.method === "GET" && pathname === "/api/fraud/alerts") {
        sendJson(res, 200, state.fraudAlerts);
        return;
      }

      if (req.method === "GET" && pathname === "/api/profile") {
        sendJson(res, 200, state.user);
        return;
      }

      if (req.method === "PATCH" && pathname === "/api/profile/security") {
        const body = await parseBody(req);
        state.user = {
          ...state.user,
          biometricEnabled:
            typeof body.biometricEnabled === "boolean"
              ? body.biometricEnabled
              : state.user.biometricEnabled,
          transactionPinEnabled:
            typeof body.transactionPinEnabled === "boolean"
              ? body.transactionPinEnabled
              : state.user.transactionPinEnabled,
          twoFactorEnabled:
            typeof body.twoFactorEnabled === "boolean"
              ? body.twoFactorEnabled
              : state.user.twoFactorEnabled,
        };
        saveState();
        sendJson(res, 200, { success: true, user: state.user });
        return;
      }

      sendJson(res, 404, { success: false, message: "Route not found" });
      return;
    }

    // Serve static files from dist directory
    if (req.method === "GET") {
      let filePath = path.join(distDir, pathname);

      // Try to serve the exact file
      if (serveFile(res, filePath)) {
        return;
      }

      // For paths without extension, try as directory with index.html
      if (!path.extname(filePath)) {
        if (serveFile(res, path.join(filePath, "index.html"))) {
          return;
        }
      }

      // Fallback to index.html for SPA routing
      if (serveFile(res, path.join(distDir, "index.html"))) {
        return;
      }

      // If dist doesn't exist, show helpful message
      res.writeHead(500, { "Content-Type": "text/html" });
      res.end(`
        <html>
          <head><title>NexusPay - Build Required</title></head>
          <body style="font-family: sans-serif; padding: 20px;">
            <h1>Frontend Build Required</h1>
            <p>The frontend has not been built yet.</p>
            <p>Please run: <code>npm run build</code></p>
            <p>Then restart the server.</p>
          </body>
        </html>
      `);
      return;
    }

    sendJson(res, 405, { success: false, message: "Method not allowed" });
  } catch (error) {
    sendJson(res, 500, {
      success: false,
      message: error instanceof Error ? error.message : "Unknown server error",
    });
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`NexusPay API listening on http://0.0.0.0:${PORT}`);
});
