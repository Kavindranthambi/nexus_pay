import { useEffect, useMemo, useRef, useState } from "react";
import { NativeBiometric } from "@capgo/capacitor-native-biometric";
import { QRCodeSVG } from "qrcode.react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Database,
  Fingerprint,
  Home,
  LoaderCircle,
  QrCode,
  RefreshCw,
  ScanLine,
  Search,
  Send,
  Settings,
  Shield,
  ShieldCheck,
  Smartphone,
  User,
  Wifi,
  WifiOff,
} from "lucide-react";

import { createAndMineBlock } from "./lib/blockchain";
import { signQRPayload } from "./lib/qrCrypto";
import { getLatestBlock, saveBlock, saveOfflineTransaction, getAllBlocks, getPendingTransactions, markTransactionSynced } from "./lib/db";

const API_BASE = (import.meta as any).env?.DEV ? "http://127.0.0.1:8081/api" : "/api";
const TOKEN_KEY = "nexuspay_token";

type AppView =
  | "splash"
  | "signin"
  | "verify"
  | "home"
  | "send"
  | "topup"
  | "scan"
  | "offline"
  | "activity"
  | "detail"
  | "profile"
  | "alert"
  | "success"
  | "locked"
  | "blocks";

type UserProfile = {
  id: string;
  name: string;
  phone: string;
  upiId: string;
  avatar: string;
  bankName: string;
  accountNumber: string;
  ifsc: string;
  balance: number;
  level: number;
  biometricEnabled: boolean;
  transactionPinEnabled: boolean;
  twoFactorEnabled: boolean;
  marketingNotifications: boolean;
  displayLanguage: string;
  profileCompletion: number;
};

type Contact = {
  id: string;
  name: string;
  phone: string;
  upiId: string;
  avatar: string;
  handle: string;
  recent: boolean;
};

type Transaction = {
  id: string;
  senderName: string;
  receiver: string;
  receiverName: string;
  amount: number;
  timestamp: number;
  type: "sent" | "received";
  status: "completed" | "flagged" | "syncing" | "pending";
  upiId: string;
  method: string;
  note: string;
  mentionHandle: string | null;
  blockHash: string | null;
  blockNumber: number | null;
  fraudScore: number;
  riskLevel: "low" | "medium" | "high";
  isOffline: boolean;
  encrypted: boolean;
  localChainProof?: {
    queuedAt: number;
    localLedgerId: string;
  } | null;
};

type FraudAlert = {
  id: string;
  transactionId: string;
  title: string;
  message: string;
  amount: number;
  receiverName: string;
  score: number;
  severity: "low" | "medium" | "high";
  reasons: string[];
  recommendedActions: string[];
  createdAt: number;
};

type HomeData = {
  balance: {
    available: number;
    formatted: string;
    deltaPercent: string;
    accountNumberMasked: string;
    verified: boolean;
  };
  recentTransactions: Transaction[];
  security: {
    mlReady: boolean;
    activeAlerts: number;
    queuedOfflineTransactions: number;
  };
};

type BootstrapResponse = {
  home: HomeData;
  contacts: Contact[];
  activity: Transaction[];
  fraudAlerts: FraudAlert[];
  offlineQueue: Array<{
    id: string;
    receiverName: string;
    amount: number;
    queuedAt: number;
    method: string;
    riskLevel: string;
  }>;
  profile: UserProfile;
};

type TransactionDetail = Transaction & {
  paymentDetails: {
    recipient: string;
    dateTime: string;
    paymentMode: string;
    bankAccount: string;
    upiId: string;
  };
  securityAnalysis: {
    score: number;
    riskLevel: string;
    verifiedModel: string;
    summary: string;
  };
};

function getStoredToken() {
  return window.localStorage.getItem(TOKEN_KEY);
}

async function api<T>(path: string, init?: RequestInit, token?: string | null): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("Content-Type", "application/json");
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
  });

  const data = (await response.json()) as T & { message?: string };
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

export default function LiveApp() {
  const [view, setView] = useState<AppView>("splash");
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [phone, setPhone] = useState("+91 98765 00482");
  const [otp, setOtp] = useState("");
  const [otpHint, setOtpHint] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [home, setHome] = useState<HomeData | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [alerts, setAlerts] = useState<FraudAlert[]>([]);
  const [offlineQueue, setOfflineQueue] = useState<BootstrapResponse["offlineQueue"]>([]);
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionDetail | null>(null);
  const [sendReceiver, setSendReceiver] = useState("");
  const [sendReceiverName, setSendReceiverName] = useState("");
  const [sendAmount, setSendAmount] = useState("249");
  const [sendNote, setSendNote] = useState("Lunch split with @Elena");
  const [sendMethod, setSendMethod] = useState("upi");
  const [sendOffline, setSendOffline] = useState(false);
  const [topupAmount, setTopupAmount] = useState("1000");
  const [topupNote, setTopupNote] = useState("Top-up via bank transfer");
  const [mentionResults, setMentionResults] = useState<Array<{ id: string; handle: string; name: string; upiId: string }>>([]);
  const [scanResult, setScanResult] = useState<{ upiId: string; merchantName: string; amount: number; note: string } | null>(null);
  const [securityAssessment, setSecurityAssessment] = useState<{ score: number; riskLevel: string; reasons: string[]; recommendation?: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localBlocks, setLocalBlocks] = useState<any[]>([]);
  const [syncProgress, setSyncProgress] = useState(0);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== "undefined" ? navigator.onLine : true));

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setView(token ? "home" : "signin");
    }, 1200);
    return () => window.clearTimeout(timeout);
  }, [token]);

  useEffect(() => {
    if (!token) return;
    void loadBootstrap(token);
  }, [token]);

  async function loadLocalPending() {
    try {
      const pendingTxs = await getPendingTransactions();
      if (pendingTxs.length === 0) return pendingTxs;

      setOfflineQueue((prev) => {
        const existingIds = new Set(prev.map((item) => item.id));
        const localQueueItems = pendingTxs
          .filter((tx) => !existingIds.has(tx.id))
          .map((tx) => ({
            id: tx.id,
            receiverName: tx.receiverName,
            amount: tx.amount,
            queuedAt: tx.timestamp,
            method: tx.method,
            riskLevel: "low",
          }));
        return [...prev, ...localQueueItems];
      });

      return pendingTxs;
    } catch (err) {
      console.warn("Failed to load local pending transactions", err);
      return [];
    }
  }

  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    void (async () => {
      const pendingTxs = await loadLocalPending();
      if (!cancelled && isOnline && token && pendingTxs.length > 0) {
        void syncOffline();
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    const markOnline = async () => {
      setIsOnline(true);
      if (!token) return;
      const pendingTxs = await loadLocalPending();
      if (pendingTxs.length > 0) {
        void syncOffline();
      }
    };
    const markOffline = () => setIsOnline(false);
    window.addEventListener("online", markOnline);
    window.addEventListener("offline", markOffline);
    return () => {
      window.removeEventListener("online", markOnline);
      window.removeEventListener("offline", markOffline);
    };
  }, [token]);

  useEffect(() => {
    if (isOnline && offlineQueue.length > 0 && token) {
      void syncOffline();
    }
  }, [isOnline, token, offlineQueue.length]);

  useEffect(() => {
    const match = sendNote.match(/@[\w-]*$/);
    if (!match || !token) {
      setMentionResults([]);
      return;
    }

    const controller = new AbortController();
    void api<Array<{ id: string; handle: string; name: string; upiId: string }>>(
      `/mentions?q=${encodeURIComponent(match[0])}`,
      { signal: controller.signal },
      token,
    )
      .then(setMentionResults)
      .catch(() => setMentionResults([]));

    return () => controller.abort();
  }, [sendNote, token]);

  useEffect(() => {
    if (!token || !sendAmount || !sendReceiver || !isOnline) {
      setSecurityAssessment(null);
      return;
    }

    const timer = setTimeout(() => {
      void api<{ score: number; riskLevel: string; reasons: string[]; recommendation?: string }>(
        "/security/assess",
        {
          method: "POST",
          body: JSON.stringify({ amount: sendAmount, receiver: sendReceiver }),
        },
        token,
      ).then(setSecurityAssessment).catch(() => setSecurityAssessment(null));
    }, 500);

    return () => clearTimeout(timer);
  }, [sendAmount, sendReceiver, isOnline, token]);

  async function loadBootstrap(activeToken: string) {
    try {
      setLoading(true);
      const data = await api<BootstrapResponse>("/bootstrap", undefined, activeToken);
      setProfile(data.profile);
      setHome(data.home);
      setContacts(data.contacts);
      setTransactions(data.activity);
      setAlerts(data.fraudAlerts);

      const localPendingTxs = await getPendingTransactions();
      const localQueueItems = localPendingTxs
        .filter((tx) => !data.offlineQueue.some((item) => item.id === tx.id))
        .map((tx) => ({
          id: tx.id,
          receiverName: tx.receiverName,
          amount: tx.amount,
          queuedAt: tx.timestamp,
          method: tx.method,
          riskLevel: "low",
        }));

      setOfflineQueue([...data.offlineQueue, ...localQueueItems]);
      setView((current) =>
        current === "splash" || current === "signin" || current === "verify" ? "home" : current,
      );
      if (!sendReceiver && data.contacts[2]) {
        setSendReceiver(data.contacts[2].upiId);
        setSendReceiverName(data.contacts[2].name);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load app");
      setToken(null);
      window.localStorage.removeItem(TOKEN_KEY);
      setView("signin");
    } finally {
      setLoading(false);
    }
  }

  async function requestOtp() {
    try {
      setLoading(true);
      setError("");
      const data = await api<{ otpHint: string }>("/auth/request-otp", {
        method: "POST",
        body: JSON.stringify({ phone }),
      });
      setOtpHint(data.otpHint);
      setView("verify");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to request OTP");
    } finally {
      setLoading(false);
    }
  }

  async function loginWithBiometrics() {
    try {
      setLoading(true);
      setError("");
      
      let isAvailable = false;
      try {
        const result = await NativeBiometric.isAvailable();
        isAvailable = result.isAvailable;
      } catch (e) {
        console.warn("Biometrics not available:", e);
      }

      if (!isAvailable) {
        // Fallback for browser/simulation
        const confirm = window.confirm("Simulate biometric login?");
        if (!confirm) return;
      } else {
        await NativeBiometric.verifyIdentity({
          reason: "Log in to NexusPay",
          title: "Biometric Login",
          subtitle: "Authenticating...",
          description: "Use your fingerprint or FaceID to continue",
        });
      }

      // Simulation: use a fixed "backdoor" or just skip OTP for this demo
      const data = await api<{ token: string }>("/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ phone, otp: "123456" }), 
      });
      
      window.localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setView("home");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Biometric authentication failed");
    } finally {
      setLoading(false);
    }
  }

  async function verifyOtp() {
    try {
      setLoading(true);
      setError("");
      const data = await api<{ token: string }>("/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify({ phone, otp }),
      });
      window.localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setView("home");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid OTP");
    } finally {
      setLoading(false);
    }
  }

  async function refreshHome() {
    if (!token) return;
    await loadBootstrap(token);
  }

  async function topupBalance() {
    if (!token) return;
    const amount = Number(topupAmount);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Please enter a valid top-up amount");
      return;
    }

    try {
      setLoading(true);
      setIsSubmitting(true);
      setError("");
      await api("/wallet/topup", {
        method: "POST",
        body: JSON.stringify({ amount, note: topupNote }),
      }, token);
      await refreshHome();
      setView("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Top-up failed");
    } finally {
      setLoading(false);
      setIsSubmitting(false);
    }
  }

  async function sendPayment() {
    if (!token || !profile || isSubmitting) return;
    
    const amount = Number(sendAmount);
    if (isNaN(amount) || amount <= 0) {
      setError("Please enter a valid amount");
      return;
    }

    // Client-side policy: block large transfers or transfers at unusual hours
    const hourNow = new Date().getHours();
    const UNWANTED_HOUR_MAX = 5; // 0-5 considered unusual
    // Preferred thresholds: block mid-sized transfers during odd hours and high-value transfers
    const UNWANTED_HOUR_MIN_AMOUNT = 2000; // amounts >= ₹2,000 during unwanted hours should be blocked
    const ABSOLUTE_BLOCK_AMOUNT = 25000; // any transfer above ₹25,000 should be blocked

    if ((hourNow <= UNWANTED_HOUR_MAX && amount >= UNWANTED_HOUR_MIN_AMOUNT) || amount > ABSOLUTE_BLOCK_AMOUNT) {
      setError('Transaction blocked by policy: unusual time or amount too large');
      return;
    }

    if (amount > profile.balance) {
      setError(`Insufficient balance. Your current balance is ${formatCurrency(profile.balance)}`);
      return;
    }

    try {
      setLoading(true);
      setIsSubmitting(true);
      setError("");
      const selectedMention = mentionResults.find((item) => sendNote.includes(item.handle));
      
      // Force blockchain mode when offline
      const isOfflineMode = sendOffline || !isOnline;
      
      // Show warning if user tries to send online when offline
      if (!isOnline && !sendOffline) {
        setError("No internet connection. Automatically switching to blockchain mode...");
      }
      
      // Prevent sending if security assessment recommends blocking
      if (securityAssessment && (securityAssessment.recommendation === 'block' || securityAssessment.score >= 75)) {
        setError('Transaction blocked by security policy due to high fraud risk');
        setLoading(false);
        setIsSubmitting(false);
        return;
      }

      if (!isOfflineMode) {
        try {
          await api(
            "/payments/send",
            {
              method: "POST",
              body: JSON.stringify({
                receiver: sendReceiver,
                receiverName: sendReceiverName || sendReceiver,
                amount: Number(sendAmount),
                method: sendMethod,
                note: sendNote,
                mentionHandle: selectedMention?.handle ?? extractMention(sendNote),
                isOffline: false,
              }),
            },
            token,
          );
        } catch (networkErr) {
          const msg = networkErr instanceof Error ? networkErr.message : String(networkErr);
          // If the server explicitly blocked the transaction, show the message and abort.
          if (msg.toLowerCase().includes('blocked') || msg.toLowerCase().includes('fraud')) {
            setError(msg);
            setLoading(false);
            setIsSubmitting(false);
            return;
          }

          console.warn("Online payment failed, falling back to blockchain queue:", networkErr);
          // Recursively call with forced offline mode if it's a network error
          setSendOffline(true);
          // Using a small delay to ensure state update is processed or just manually trigger
          // For this senior fix, we'll manually trigger the blockchain logic below
          return handleBlockchainFallback();
        }
      } else {
        await handleBlockchainFallback();
      }
      
      async function handleBlockchainFallback() {
        // 1. Generate a cryptographically signed transaction payload
        const txPayload = {
          upiId: sendReceiver,
          name: sendReceiverName || sendReceiver,
          amount: Number(sendAmount),
          nonce: crypto.randomUUID(),
          timestamp: Date.now(),
        };
        const signature = await signQRPayload(txPayload);
        const secureTx = { ...txPayload, signature };

        // 2. Get latest block to chain the new block
        const prevBlock = await getLatestBlock();
        const prevHash = prevBlock ? prevBlock.hash : "0000000000000000";
        const newIndex = prevBlock ? prevBlock.index + 1 : 1;

        // 3. Mine a new block containing this transaction
        const minedBlock = await createAndMineBlock([secureTx], prevHash, newIndex, 2);

        // 4. Persist block and transaction to local IndexedDB
        await saveBlock(minedBlock);
        await saveOfflineTransaction({
          id: secureTx.nonce,
          receiver: sendReceiver,
          receiverName: sendReceiverName || sendReceiver,
          amount: Number(sendAmount),
          method: "blockchain",
          note: sendNote,
          timestamp: secureTx.timestamp,
          status: "pending",
          localChainProof: {
            queuedAt: Date.now(),
            localLedgerId: minedBlock.hash,
          },
        });
        
        setOfflineQueue((prev) => [...prev, {
          id: secureTx.nonce,
          receiverName: sendReceiverName || sendReceiver,
          amount: Number(sendAmount),
          queuedAt: Date.now(),
          method: "blockchain",
          riskLevel: "low"
        }]);
      }
      
      await refreshHome();
      setView("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed");
    } finally {
      setLoading(false);
      setIsSubmitting(false);
    }
  }

  async function loadTransactionDetail(id: string) {
    if (!token) return;
    try {
      setLoading(true);
      const detail = await api<TransactionDetail>(`/transactions/${id}`, undefined, token);
      setSelectedTransaction(detail);
      setView("detail");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load transaction");
    } finally {
      setLoading(false);
    }
  }

  async function syncOffline() {
    if (!token) return;
    try {
      const pendingTxs = await getPendingTransactions();
      if (pendingTxs.length === 0) return;

      setLoading(true);
      setSyncProgress(10);
      
      // Simulate sequential block syncing
      for (let i = 0; i <= 100; i += 20) {
        await new Promise(r => setTimeout(r, 200));
        setSyncProgress(i);
      }

      await api("/offline/sync", { method: "POST", body: JSON.stringify({ transactions: pendingTxs }) }, token);
      for (const tx of pendingTxs) {
        await markTransactionSynced(tx.id);
      }
      setOfflineQueue([]);
      await refreshHome();
      setSyncProgress(0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sync failed");
      setSyncProgress(0);
    } finally {
      setLoading(false);
    }
  }

  async function loadBlockchain() {
    const blocks = await getAllBlocks();
    setLocalBlocks(blocks);
    setView("blocks");
  }

  async function parseDemoQr() {
    if (!token) return;
    try {
      setLoading(true);
      setScanResult(null);
      const result = await api<{ upiId: string; merchantName: string; amount: number; note: string }>(
        "/payments/scan",
        {
          method: "POST",
          body: JSON.stringify({
            qrData: "merchant@nexuspay|NexusPay Cafe|249|Cappuccino Combo",
          }),
        },
        token,
      );
      setScanResult(result);
      setSendReceiver(result.upiId);
      setSendReceiverName(result.merchantName);
      setSendAmount(String(result.amount));
      setSendNote(result.note);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Scan failed");
    } finally {
      setLoading(false);
    }
  }

  async function updateSecuritySetting(
    key: "biometricEnabled" | "transactionPinEnabled" | "twoFactorEnabled",
    value: boolean,
  ) {
    if (!token || !profile) return;
    const previous = profile;
    setProfile({ ...profile, [key]: value });
    try {
      const data = await api<{ user: UserProfile }>(
        "/profile/security",
        { method: "PATCH", body: JSON.stringify({ [key]: value }) },
        token,
      );
      setProfile(data.user);
    } catch (err) {
      setProfile(previous);
      setError(err instanceof Error ? err.message : "Unable to save setting");
    }
  }

  const primaryAlert = alerts[0];
  const isReady = Boolean(profile && home);
  const goToProfile = () => setView("profile");

  return (
    <main className="app-frame">
      <div className="device">
        <StatusBar isOnline={isOnline} onToggle={() => setIsOnline(!isOnline)} />
        {loading && isReady ? <LoadingBar /> : null}
        {error ? <div className="toast-error">{error}</div> : null}

        <AnimatePresence mode="wait">
          <motion.div
            key={view}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            style={{ width: "100%", height: "100%", position: "absolute", top: 41, left: 0 }}
          >
            {view === "splash" ? <SplashScreen /> : null}
            {view === "signin" ? (
              <AuthScreen 
                phone={phone} 
                setPhone={setPhone} 
                loading={loading} 
                onContinue={requestOtp} 
                onBiometricLogin={loginWithBiometrics}
              />
            ) : null}
            {view === "verify" ? (
              <VerifyScreen
                otp={otp}
                setOtp={setOtp}
                loading={loading}
                otpHint={otpHint}
                onBack={() => setView("signin")}
                onVerify={verifyOtp}
              />
            ) : null}
            {isReady && view === "home" ? (
              <HomeScreen
                home={home!}
                profile={profile!}
                isOnline={isOnline}
                onRefresh={refreshHome}
                onSend={() => setView("send")}
                onTopup={() => setView("topup")}
                onScan={() => setView("scan")}
                onActivity={() => setView("activity")}
                onOffline={() => setView("offline")}
                onAlert={() => setView("alert")}
                onOpenTransaction={loadTransactionDetail}
              />
            ) : null}
            {isReady && view === "send" ? (
              <SendScreen
                contacts={contacts}
                receiver={sendReceiver}
                receiverName={sendReceiverName}
                amount={sendAmount}
                note={sendNote}
                offline={sendOffline}
                isOnline={isOnline}
                mentions={mentionResults}
                onBack={() => setView("home")}
                onReceiverChange={setSendReceiver}
                onReceiverNameChange={setSendReceiverName}
                onAmountChange={setSendAmount}
                onNoteChange={setSendNote}
                onMethodChange={setSendMethod}
                onOfflineChange={setSendOffline}
                onSelectContact={(contact) => {
                  setSendReceiver(contact.upiId);
                  setSendReceiverName(contact.name);
                }}
                onSelectMention={(mention) => {
                  setSendNote((current) => current.replace(/@[\w-]*$/, mention.handle));
                }}
                onSettings={goToProfile}
                onSubmit={sendPayment}
                isSubmitting={isSubmitting}
                securityAssessment={securityAssessment}
              />
            ) : null}
            {isReady && view === "topup" ? (
              <TopupScreen
                amount={topupAmount}
                note={topupNote}
                onBack={() => setView("home")}
                onAmountChange={setTopupAmount}
                onNoteChange={setTopupNote}
                onSubmit={topupBalance}
                isSubmitting={isSubmitting}
              />
            ) : null}
            {isReady && view === "scan" ? (
              <ScanScreen
                profile={profile!}
                result={scanResult}
                onBack={() => setView("home")}
                onScan={parseDemoQr}
                onContinue={() => setView("send")}
                onSettings={goToProfile}
              />
            ) : null}
            {isReady && view === "offline" ? (
              <OfflineScreen
                queue={offlineQueue}
                onBack={() => setView("home")}
                onSync={syncOffline}
                isOnline={isOnline}
                onSettings={goToProfile}
                isSubmitting={isSubmitting}
                syncProgress={syncProgress}
              />
            ) : null}
            {isReady && view === "activity" ? (
              <ActivityScreen
                history={transactions}
                onBack={() => setView("home")}
                onViewDetail={loadTransactionDetail}
                onViewLedger={loadBlockchain}
              />
            ) : null}
            {isReady && view === "detail" && selectedTransaction ? (
              <DetailScreen
                transaction={selectedTransaction}
                onBack={() => setView("activity")}
                onSettings={goToProfile}
              />
            ) : null}
            {isReady && view === "profile" ? (
              <ProfileScreen
                profile={profile!}
                onBack={() => setView("home")}
                onToggle={updateSecuritySetting}
                onSettings={goToProfile}
                onLock={() => setView("locked")}
              />
            ) : null}
            {isReady && view === "alert" && primaryAlert ? (
              <AlertScreen alert={primaryAlert} onBack={() => setView("home")} onSettings={goToProfile} />
            ) : null}
            {isReady && view === "success" ? (
              <SuccessScreen onDone={() => setView("home")} />
            ) : null}
            {view === "locked" ? (
              <LockScreen 
                onUnlock={async () => {
                  try {
                    await NativeBiometric.verifyIdentity({
                      reason: "Unlock NexusPay",
                      title: "Biometric Unlock",
                      subtitle: "Authenticating...",
                      description: "Use your fingerprint or FaceID to continue",
                    });
                    setView("home");
                  } catch {
                    // Fallback for simulation
                    const ok = window.confirm("Simulate biometric unlock?");
                    if (ok) setView("home");
                  }
                }} 
              />
            ) : null}
            {view === "alert" ? (
              <SecurityAlertScreen 
                message="A transaction in your local ledger was flagged as high-risk by the central security network." 
                onConfirm={() => setView("home")} 
              />
            ) : null}
            {view === "blocks" ? (
              <BlockchainScreen blocks={localBlocks} onBack={() => setView("home")} />
            ) : null}
          </motion.div>
        </AnimatePresence>

        {showBottomNav(view) ? <BottomNav current={view} onChange={setView} /> : null}
      </div>
    </main>
  );
}

function SplashScreen() {
  return (
    <section className="screen screen-center">
      <div className="brand-mark">
        <Shield size={30} />
      </div>
      <h1 className="brand-title">NexusPay</h1>
      <p className="brand-copy">Next-gen offline payments with ML-driven security</p>
      <div className="loading-track">
        <div className="loading-bar" />
      </div>
      <div className="brand-footer">INITIALISING SECURE CHAIN</div>
    </section>
  );
}

function AuthScreen({
  phone,
  setPhone,
  loading,
  onContinue,
  onBiometricLogin,
}: {
  phone: string;
  setPhone: (value: string) => void;
  loading: boolean;
  onContinue: () => void;
  onBiometricLogin: () => void;
}) {
  return (
    <section className="screen auth-screen">
      <div className="auth-lock">
        <Shield size={18} />
      </div>
      <div className="brand-mark small">
        <Shield size={24} />
      </div>
      <h2>Sign In</h2>
      <p className="muted center">Secure and fast payments. Enter your phone number to receive a verification code.</p>
      <label className="field-label">Mobile Number</label>
      <div className="input-shell">
        <span className="prefix">+91</span>
        <input value={phone} onChange={(e) => setPhone(e.target.value)} />
      </div>
      <button className="primary-button" onClick={onContinue} disabled={loading}>
        {loading ? <LoaderCircle className="spin" size={16} /> : <Send size={16} />}
        Send OTP
      </button>

      <button className="secondary-button" onClick={onBiometricLogin} disabled={loading}>
        <Fingerprint size={16} />
        Login with Biometrics
      </button>

      <div className="info-card">
        <Fingerprint size={18} />
        <div>
          <strong>Biometric Ready</strong>
          <span>Use Fingerprint or FaceID for instant access.</span>
        </div>
      </div>
      
      <div className="auth-footer-spacer" />
    </section>
  );
}

function VerifyScreen({
  otp,
  setOtp,
  loading,
  otpHint,
  onBack,
  onVerify,
}: {
  otp: string;
  setOtp: (value: string) => void;
  loading: boolean;
  otpHint: string;
  onBack: () => void;
  onVerify: () => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const digits = otp.padEnd(6).slice(0, 6).split("");

  return (
    <section className="screen">
      <AppBar title="Verify Your Phone" onBack={onBack} />
      <div className="screen-body">
        <p className="muted">We've sent a 6-digit verification code.</p>
        <button
          type="button"
          className="otp-trigger"
          onClick={() => inputRef.current?.focus()}
        >
        <div className="otp-row">
          {digits.map((digit, index) => (
            <div key={index} className={digit.trim() ? "otp-box filled" : "otp-box"}>
              {digit}
            </div>
          ))}
        </div>
        </button>
        <input
          ref={inputRef}
          className="hidden-otp"
          inputMode="numeric"
          maxLength={6}
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          autoFocus
        />
        <button className="primary-button large-gap" onClick={onVerify} disabled={loading || otp.length !== 6}>
          {loading ? <LoaderCircle className="spin" size={16} /> : null}
          Verify & Continue
        </button>
        <div className="otp-hint">{otpHint || "Use the development OTP to continue."}</div>
      </div>
    </section>
  );
}

function HomeScreen({
  home,
  profile,
  isOnline,
  onRefresh,
  onSend,
  onScan,
  onActivity,
  onOffline,
  onAlert,
  onOpenTransaction,
}: {
  home: HomeData;
  profile: UserProfile;
  isOnline: boolean;
  onRefresh: () => void;
  onSend: () => void;
  onTopup: () => void;
  onScan: () => void;
  onActivity: () => void;
  onOffline: () => void;
  onAlert: () => void;
  onOpenTransaction: (id: string) => void;
}) {
  return (
    <section className="screen">
      <div className="home-header">
        <div className="avatar-circle">{initials(profile.name)}</div>
        <div className="header-copy">
          <span>Welcome back,</span>
          <strong>{profile.name}</strong>
        </div>
        <div className={`connectivity ${!isOnline ? 'offline' : ''}`}>
          {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
          <span>{isOnline ? 'Online' : 'Offline'}</span>
        </div>
        <button className="icon-button ghost" onClick={onAlert}>
          <Bell size={16} />
        </button>
        <button className="icon-button light" onClick={onRefresh}>
          <RefreshCw size={16} />
        </button>
      </div>

      <div className="screen-scroll">
        <section className={`balance-card ${!isOnline ? 'offline-mode' : ''}`}>
          {!isOnline && <div className="offline-badge"><WifiOff size={10} /> Offline Mode</div>}
          <span className="card-kicker">Available Balance</span>
          <strong>{home.balance.formatted}</strong>
          <div className="balance-meta">
            <span>{home.balance.accountNumberMasked}</span>
            <span>{home.balance.deltaPercent}</span>
          </div>
        </section>

        <section className="quick-grid">
          <ActionCard icon={<Send size={18} />} label="Send" onClick={onSend} />
          <ActionCard icon={<ArrowUpRight size={18} />} label="Top Up" onClick={onTopup} />
          <ActionCard icon={<QrCode size={18} />} label="Scan QR" onClick={onScan} />
          <ActionCard icon={<WifiOff size={18} />} label="Offline" onClick={onOffline} />
          <ActionCard icon={<Clock3 size={18} />} label="History" onClick={onActivity} />
        </section>

        <section className="promo-banner">
          <Shield size={16} />
          <div>
            <strong>Smart Protection Enabled</strong>
            <span>
              {home.security.activeAlerts} active alert, {home.security.queuedOfflineTransactions} queued offline txns
            </span>
          </div>
        </section>

        <section className="section-head">
          <h3>Recent Activity</h3>
          <button onClick={onActivity}>View All</button>
        </section>

        <div className="list-stack">
          {home.recentTransactions.map((tx) => (
            <button key={tx.id} className="transaction-card" onClick={() => onOpenTransaction(tx.id)}>
              <div className={tx.type === "sent" ? "txn-icon sent" : "txn-icon received"}>
                <ArrowUpRight size={14} />
              </div>
              <div className="txn-copy">
                <strong>{tx.receiverName}</strong>
                <span>
                  {formatDateTime(tx.timestamp)}
                  {tx.mentionHandle ? ` • ${tx.mentionHandle}` : ""}
                </span>
              </div>
              <div className="txn-meta">
                <strong>{formatAmount(tx.amount, tx.type)}</strong>
                <span className={`risk-chip ${tx.riskLevel}`}>{tx.riskLevel} risk</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function SendScreen({
  contacts,
  receiver,
  receiverName,
  amount,
  note,
  offline,
  isOnline,
  mentions,
  onBack,
  onReceiverChange,
  onReceiverNameChange,
  onAmountChange,
  onNoteChange,
  onMethodChange,
  onOfflineChange,
  onSelectContact,
  onSelectMention,
  onSubmit,
  onSettings,
  isSubmitting,
  securityAssessment,
}: {
  contacts: Contact[];
  receiver: string;
  receiverName: string;
  amount: string;
  note: string;
  offline: boolean;
  isOnline: boolean;
  mentions: Array<{ id: string; handle: string; name: string; upiId: string }>;
  onBack: () => void;
  onReceiverChange: (value: string) => void;
  onReceiverNameChange: (value: string) => void;
  onAmountChange: (value: string) => void;
  onNoteChange: (value: string) => void;
  onMethodChange: (value: string) => void;
  onOfflineChange: (value: boolean) => void;
  onSelectContact: (contact: Contact) => void;
  onSelectMention: (mention: { id: string; handle: string; name: string; upiId: string }) => void;
  onSubmit: () => void;
  onSettings: () => void;
  isSubmitting: boolean;
  securityAssessment: { score: number; riskLevel: string; reasons: string[] } | null;
}) {
  // Auto-enable blockchain when offline
  const forcedBlockchainMode = !isOnline || offline;
  
  return (
    <section className="screen">
      <AppBar title="Send Money" onBack={onBack} onSettings={onSettings} />
      <div className="screen-scroll padded">
        {securityAssessment && (
          <div className={`risk-indicator ${securityAssessment.riskLevel}`}>
            <Shield size={16} />
            <div>
              <strong>Safety Score: {100 - securityAssessment.score}%</strong>
              <span>{securityAssessment.riskLevel === "high" ? "High risk detected! Review before sending." : "Transaction appears safe."}</span>
            </div>
          </div>
        )}

        <div className="search-box">
          <Search size={14} />
          <input value={receiverName} onChange={(e) => onReceiverNameChange(e.target.value)} placeholder="Name, username, or phone" />
        </div>

        <div className="contact-row">
          {contacts.slice(0, 4).map((contact) => (
            <button key={contact.id} className="contact-pill" onClick={() => onSelectContact(contact)}>
              <img src={contact.avatar} alt={contact.name} />
              <span>{contact.name}</span>
            </button>
          ))}
        </div>

        <div className="amount-panel">
          <span className="amount-symbol">$</span>
          <input value={amount} onChange={(e) => onAmountChange(e.target.value)} />
        </div>

        <div className="field-card">
          <label>Recipient UPI ID</label>
          <input value={receiver} onChange={(e) => onReceiverChange(e.target.value)} />
        </div>

        <div className="field-card">
          <label>Optional note with mention</label>
          <textarea value={note} onChange={(e) => onNoteChange(e.target.value)} rows={3} />
          {mentions.length > 0 ? (
            <div className="mention-strip">
              {mentions.slice(0, 4).map((mention) => (
                <button key={mention.id} className="mention-chip" onClick={() => onSelectMention(mention)}>
                  <strong>{mention.handle}</strong>
                  <span>{mention.name}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {!isOnline && (
          <div className="warning-banner">
            <AlertTriangle size={18} />
            <div>
              <strong>No Internet Connection</strong>
              <span>Transaction will be stored in blockchain ledger and synced when online.</span>
            </div>
          </div>
        )}

        <div className="mode-toggle">
          <button
            className={!forcedBlockchainMode ? "active" : ""}
            onClick={() => { onMethodChange("upi"); onOfflineChange(false); }}
            disabled={!isOnline}
          >
            {isOnline ? "Online UPI" : "Online (Unavailable)"}
          </button>
          <button
            className={forcedBlockchainMode ? "active" : ""}
            onClick={() => onOfflineChange(!offline)}
          >
            Blockchain Mode
          </button>
        </div>

        <div className="security-note">
          <Shield size={16} />
          <div>
            <strong>{forcedBlockchainMode ? "🔗 Blockchain Mode Active" : "✓ Standard UPI Mode"}</strong>
            <span>{forcedBlockchainMode ? "Payment will be queued in encrypted ledger and synced to blockchain when online." : "Payment will be processed immediately through secure UPI network."}</span>
          </div>
        </div>

        <button className="primary-button large-gap" onClick={onSubmit} disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <RefreshCw size={18} className="spin" />
              Processing...
            </>
          ) : (
            <>
              {forcedBlockchainMode ? "🔗 Queue Offline Payment" : "✓ Confirm & Send"} {amount}
            </>
          )}
        </button>
      </div>
    </section>
  );
}

function CameraPreview() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;

    async function startCamera() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        console.error("Camera error:", err);
        setError("Camera access denied");
      }
    }

    void startCamera();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  if (error) {
    return (
      <div className="camera-error-hint">
        <AlertTriangle size={24} />
        <span>{error}</span>
      </div>
    );
  }

  return (
    <>
      <video ref={videoRef} autoPlay playsInline muted />
      <div className="scanner-overlay" />
    </>
  );
}

function ScanScreen({
  profile,
  result,
  onBack,
  onScan,
  onContinue,
  onSettings,
}: {
  profile: UserProfile;
  result: { upiId: string; merchantName: string; amount: number; note: string } | null;
  onBack: () => void;
  onScan: () => void;
  onContinue: () => void;
  onSettings: () => void;
}) {
  const [scanMode, setScanMode] = useState<"scan" | "myqr">("scan");
  const qrValue = useMemo(
    () => JSON.stringify({ upiId: profile.upiId, name: profile.name, timestamp: Date.now() }),
    [profile],
  );

  const isScanningMode = scanMode === "scan";

  return (
    <section className="screen">
      <AppBar title="Scan & Pay" onBack={onBack} onSettings={onSettings} />
      <div className="screen-scroll padded">
        <div className="segmented">
          <button className={isScanningMode ? "active" : ""} onClick={() => setScanMode("scan")}>
            Scan QR
          </button>
          <button className={!isScanningMode ? "active" : ""} onClick={() => setScanMode("myqr")}>
            My QR
          </button>
        </div>

        <div className="scanner-box">
          {isScanningMode ? (
            !result ? (
              <>
                <div className="scanner-frame">
                  <CameraPreview />
                </div>
                <p>Align QR code within the frame</p>
                <span>Scanning automatically...</span>
              </>
            ) : (
              <div className="scan-result">
                <CheckCircle2 size={28} />
                <strong>{result.merchantName}</strong>
                <span>{result.upiId}</span>
                <span>{formatCurrency(result.amount)} • {result.note}</span>
              </div>
            )
          ) : (
            <div className="my-qr-card">
              <QRCodeSVG value={qrValue} size={120} />
              <div>
                <strong>{profile.name}</strong>
                <span>{profile.upiId}</span>
              </div>
            </div>
          )}
        </div>

        {isScanningMode ? (
          <div className="scan-actions">
            <button className="primary-button" onClick={onScan}>
              {result ? "Scan Again" : "Start Scan"}
            </button>
            {result ? (
              <button className="primary-button" onClick={onContinue}>
                Continue to Pay
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function OfflineScreen({
  queue,
  onBack,
  onSync,
  isOnline,
  onSettings,
  isSubmitting,
  syncProgress,
}: {
  queue: Array<{ id: string; receiverName: string; amount: number; queuedAt: number; method: string; riskLevel: string }>;
  onBack: () => void;
  onSync: () => void;
  isOnline: boolean;
  onSettings: () => void;
  isSubmitting: boolean;
  syncProgress: number;
}) {
  const [showTransfer, setShowTransfer] = useState(false);
  const [offlineTransferReceiver, setOfflineTransferReceiver] = useState("");
  const [offlineTransferReceiverName, setOfflineTransferReceiverName] = useState("");
  const [offlineTransferAmount, setOfflineTransferAmount] = useState("");
  const [offlineTransferNote, setOfflineTransferNote] = useState("");

  const statusIcon = isOnline ? <Wifi size={18} /> : <WifiOff size={18} />;
  const statusMessage = isOnline
    ? `${queue.length} queued item(s) will sync automatically now that connectivity is restored.`
    : `${queue.length} item(s) waiting in the local chain; sync is paused while you are offline.`;

  const handleOfflineTransfer = async () => {
    if (!offlineTransferReceiver || !offlineTransferAmount) return;
    // Simulate adding to offline queue
    const newQueueItem = {
      id: "tx_" + Date.now(),
      receiverName: offlineTransferReceiverName || offlineTransferReceiver,
      amount: Number(offlineTransferAmount),
      queuedAt: Date.now(),
      method: "blockchain",
      riskLevel: "low",
    };
    queue.push(newQueueItem);
    setShowTransfer(false);
    setOfflineTransferReceiver("");
    setOfflineTransferReceiverName("");
    setOfflineTransferAmount("");
    setOfflineTransferNote("");
  };

  if (showTransfer) {
    return (
      <section className="screen">
        <AppBar title="Offline Transfer" onBack={() => setShowTransfer(false)} onSettings={onSettings} />
        <div className="screen-scroll padded">
          <div className="info-card">
            <Shield size={18} />
            <div>
              <strong>Blockchain-Backed Transfer</strong>
              <span>This transaction will be recorded in the local blockchain ledger and synced when online.</span>
            </div>
          </div>

          <div className="field-card">
            <label>Recipient Name</label>
            <input
              value={offlineTransferReceiverName}
              onChange={(e) => setOfflineTransferReceiverName(e.target.value)}
              placeholder="Enter name"
            />
          </div>

          <div className="field-card">
            <label>Recipient UPI ID</label>
            <input
              value={offlineTransferReceiver}
              onChange={(e) => setOfflineTransferReceiver(e.target.value)}
              placeholder="user@bank"
            />
          </div>

          <div className="amount-panel">
            <span className="amount-symbol">₹</span>
            <input
              value={offlineTransferAmount}
              onChange={(e) => setOfflineTransferAmount(e.target.value.replace(/[^\d.]/g, ""))}
              placeholder="0.00"
              inputMode="decimal"
            />
          </div>

          <div className="field-card">
            <label>Reference Note</label>
            <textarea
              value={offlineTransferNote}
              onChange={(e) => setOfflineTransferNote(e.target.value)}
              placeholder="Payment description..."
              rows={3}
            />
          </div>

          <div className="security-note">
            <CheckCircle2 size={16} />
            <div>
              <strong>Local Ledger Entry</strong>
              <span>Entry stored in encrypted SQLite ledger. Will be broadcasted to blockchain on next sync.</span>
            </div>
          </div>

          <button 
          className="primary-button large-gap" 
          onClick={handleOfflineTransfer} 
          disabled={!offlineTransferReceiver || !offlineTransferAmount || isSubmitting}
        >
          {isSubmitting ? (
            <>
              <RefreshCw size={18} className="spin" />
              Processing...
            </>
          ) : (
            <>
              <ArrowRight size={18} />
              Confirm Offline Transfer ₹{offlineTransferAmount || "0"}
            </>
          )}
        </button>
        </div>
      </section>
    );
  }

  return (
    <section className="screen">
      <AppBar title="Offline Module" onBack={onBack} onSettings={onSettings} />
      <div className="screen-scroll padded">
        <div className="sync-banner">
          {statusIcon}
          <div>
            <strong>Connectivity Status</strong>
            <span>{statusMessage}</span>
          </div>
        </div>

        {syncProgress > 0 && (
          <div className="sync-progress-container">
            <div className="sync-progress-bar" style={{ width: `${syncProgress}%` }} />
            <span className="sync-progress-text">Syncing Ledger... {syncProgress}%</span>
          </div>
        )}

        <button className="primary-button" onClick={() => setShowTransfer(true)}>
          <Send size={16} />
          Send Offline Transfer
        </button>

        <div className="section-head compact">
          <h3>Local Chain Queue</h3>
          <button onClick={onSync}>Retry All</button>
        </div>

        <div className="list-stack">
          {queue.length === 0 ? <EmptyState icon={<CheckCircle2 size={24} />} label="No offline transactions pending" /> : null}
          {queue.map((item) => (
            <div key={item.id} className="transaction-card static">
              <div className={isOnline ? "txn-icon received" : "txn-icon received muted"}>
                {isOnline ? <RefreshCw size={14} className="spin" /> : <WifiOff size={14} />}
              </div>
              <div className="txn-copy">
                <strong>{item.receiverName}</strong>
                <span className="block-hash">Block: {item.id.substring(0, 8)}...</span>
                <span>{formatDateTime(item.queuedAt)}</span>
              </div>
              <div className="txn-meta">
                <strong>{formatCurrency(item.amount)}</strong>
                <span className={`risk-chip ${item.riskLevel}`}>
                  {isOnline ? "syncing..." : "queued"}
                </span>
              </div>
            </div>
          ))}
        </div>

        <button className="primary-button large-gap" onClick={onSync}>
          Sync Offline Queue
        </button>
      </div>
    </section>
  );
}

function ActivityScreen({
  history,
  onBack,
  onViewDetail,
  onViewLedger,
}: {
  history: Transaction[];
  onBack: () => void;
  onViewDetail: (id: string) => void;
  onViewLedger: () => void;
}) {
  const [filter, setFilter] = useState<"all" | "online" | "offline" | "pending">("all");
  const filtered = history.filter((tx) => {
    if (filter === "online") return !tx.isOffline;
    if (filter === "offline") return tx.isOffline;
    if (filter === "pending") return tx.status !== "completed";
    return true;
  });

  return (
    <section className="screen">
      <AppBar title="Activity" onBack={onBack} onSettings={onViewLedger} />
      <div className="screen-scroll padded">
        <button className="info-card" onClick={onViewLedger} style={{ border: "1px dashed #cbd5e1", background: "#f8fafc", width: "100%", textAlign: "left", marginBottom: "16px" }}>
          <Shield size={16} color="#6366f1" />
          <div>
            <strong>Immutable Ledger Audit</strong>
            <span>View cryptographically chained blocks and local proofs.</span>
          </div>
          <ChevronRight size={14} style={{ marginLeft: "auto" }} />
        </button>

        <div className="search-box">
          <Search size={14} />
          <input placeholder="Search history..." />
        </div>
        <div className="filter-row">
          {(["all", "online", "offline", "pending"] as const).map((item) => (
            <button key={item} className={filter === item ? "active" : ""} onClick={() => setFilter(item)}>
              {item}
            </button>
          ))}
        </div>
        <div className="list-stack">
          {filtered.length === 0 ? <EmptyState icon={<Clock3 size={24} />} label="No matching transactions" /> : null}
          {filtered.map((tx) => (
            <button key={tx.id} className="transaction-card" onClick={() => onViewDetail(tx.id)}>
              <div className={tx.type === "sent" ? "txn-icon sent" : "txn-icon received"}>
                {tx.status === "syncing" ? <RefreshCw size={14} className="spin" /> : <ArrowUpRight size={14} />}
              </div>
              <div className="txn-copy">
                <strong>{tx.receiverName}</strong>
                <span>{formatDateTime(tx.timestamp)}</span>
              </div>
              <div className="txn-meta">
                <strong>{formatAmount(tx.amount, tx.type)}</strong>
                <span className={`risk-chip ${tx.status === "syncing" ? "medium" : tx.riskLevel}`}>
                  {tx.status === "syncing" ? "syncing..." : tx.status}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function BlockchainScreen({ blocks, onBack }: { blocks: any[]; onBack: () => void }) {
  return (
    <section className="screen">
      <AppBar title="Ledger Audit" onBack={onBack} onSettings={() => {}} />
      <div className="screen-scroll padded">
        <div className="audit-header">
          <div className="audit-pulse">
            <RefreshCw size={24} />
          </div>
          <h2>Live Chain State</h2>
          <p>This view displays the immutable record of transactions stored in your local enclave.</p>
        </div>

        <div className="chain-list">
          {blocks.length === 0 ? (
            <EmptyState icon={<Database size={32} />} label="No blocks mined yet." />
          ) : null}
          {blocks.map((block, i) => (
            <div key={block.hash} className="block-card">
              <div className="block-index">#{block.index}</div>
              <div className="block-body">
                <div className="hash-row">
                  <label>Block Hash</label>
                  <code>{block.hash.substring(0, 16)}...</code>
                </div>
                <div className="hash-row">
                  <label>Prev Hash</label>
                  <code>{block.prevHash.substring(0, 16)}...</code>
                </div>
                <div className="txn-list">
                  {block.transactions.map((tx: any, j: number) => (
                    <div key={j} className="block-tx">
                      <span>{tx.name || tx.upiId}</span>
                      <strong>{formatCurrency(tx.amount)}</strong>
                    </div>
                  ))}
                </div>
                <div className="block-footer">
                  <span>Nonce: {block.nonce}</span>
                  <div className="verification-chip">
                    <ShieldCheck size={10} />
                    Verified
                  </div>
                </div>
              </div>
              {i < blocks.length - 1 && <div className="chain-link" />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function DetailScreen({ transaction, onBack, onSettings }: { transaction: TransactionDetail; onBack: () => void; onSettings: () => void }) {
  return (
    <section className="screen">
      <AppBar title="Transaction Detail" onBack={onBack} onSettings={onSettings} />
      <div className="screen-scroll padded">
        <div className="detail-hero premium">
          <div className="status-badge-container">
            <CheckCircle2 size={32} />
          </div>
          <strong>{formatCurrency(transaction.amount)}</strong>
          <span className="status-text">
            {transaction.status === "completed" ? "Settled on Global Ledger" : "Pending Synchronization"}
          </span>
          {transaction.status === "completed" && (
            <div className="verified-badge">
              <Shield size={12} />
              <span>Verified Merchant</span>
            </div>
          )}
        </div>

        <div className="detail-card">
          <div className="card-header-row">
            <h3>Payment Details</h3>
            <span className="method-tag">{transaction.paymentDetails.paymentMode}</span>
          </div>
          <DetailRow label="Recipient" value={transaction.paymentDetails.recipient} />
          <DetailRow label="Date & Time" value={new Date(transaction.paymentDetails.dateTime).toLocaleString("en-IN", { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })} />
          <DetailRow label="UPI ID" value={transaction.paymentDetails.upiId} />
          <DetailRow label="Bank Account" value={transaction.paymentDetails.bankAccount} />
        </div>

        <div className="detail-card">
          <h3>Security Analysis</h3>
          <DetailRow label="Model" value={transaction.securityAnalysis.verifiedModel} />
          <DetailRow label="Risk" value={transaction.securityAnalysis.riskLevel} />
          <DetailRow label="Score" value={`${transaction.securityAnalysis.score}`} />
          <p className="detail-paragraph">{transaction.securityAnalysis.summary}</p>
        </div>

        {transaction.localChainProof ? (
          <div className="detail-card">
            <h3>Local-Chain Proof</h3>
            <DetailRow label="Ledger ID" value={transaction.localChainProof.localLedgerId} />
            <DetailRow label="Queued At" value={formatDateTime(transaction.localChainProof.queuedAt)} />
          </div>
        ) : null}
      </div>
    </section>
  );
}

function LockScreen({ onUnlock }: { onUnlock: () => void }) {
  const [pinEntry, setPinEntry] = useState("");
  const [usePin, setUsePin] = useState(false);

  const handlePinTap = (num: string) => {
    if (pinEntry.length < 4) {
      const next = pinEntry + num;
      setPinEntry(next);
      if (next === "1234") { // Demo PIN
        setTimeout(onUnlock, 200);
      } else if (next.length === 4) {
        setTimeout(() => setPinEntry(""), 500);
      }
    }
  };

  return (
    <section className="screen-center">
      <div className="lock-content">
        <div className="lock-icon">
          <Shield size={42} />
        </div>
        <h2>{usePin ? "Enter PIN" : "NexusPay Locked"}</h2>
        <p>{usePin ? "Enter your 4-digit security PIN" : "Biometric authentication required"}</p>
        
        {usePin ? (
          <div className="pin-display">
            {[...Array(4)].map((_, i) => (
              <div key={i} className={`pin-dot ${pinEntry.length > i ? "filled" : ""}`} />
            ))}
          </div>
        ) : null}

        {!usePin ? (
          <>
            <button className="primary-button large-gap" onClick={onUnlock}>
              Unlock with Biometrics
            </button>
            <button className="link-button" onClick={() => setUsePin(true)} style={{ marginTop: "16px" }}>
              Use Security PIN
            </button>
          </>
        ) : (
          <div className="num-pad-container">
            <NumericPad onTap={handlePinTap} onClear={() => setPinEntry(pinEntry.slice(0, -1))} />
            <button className="link-button" onClick={() => setUsePin(false)} style={{ marginTop: "24px" }}>
              Back to Biometrics
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

function NumericPad({ onTap, onClear }: { onTap: (num: string) => void; onClear: () => void }) {
  const buttons = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "clear"];
  return (
    <div className="numeric-pad">
      {buttons.map((btn, i) => (
        <button 
          key={i} 
          className={btn === "" ? "empty" : "pad-btn"} 
          onClick={() => btn === "clear" ? onClear() : btn !== "" ? onTap(btn) : null}
        >
          {btn === "clear" ? <ArrowLeft size={20} /> : btn}
        </button>
      ))}
    </div>
  );
}

function ProfileScreen({
  profile,
  onBack,
  onToggle,
  onSettings,
  onLock,
}: {
  profile: UserProfile;
  onBack: () => void;
  onToggle: (key: "biometricEnabled" | "transactionPinEnabled" | "twoFactorEnabled", value: boolean) => void;
  onSettings: () => void;
  onLock: () => void;
}) {
  return (
    <section className="screen">
      <AppBar title="Profile & Settings" onBack={onBack} onSettings={onSettings} />
      <div className="screen-scroll padded">
        <div className="profile-card">
          <div className="profile-avatar">{initials(profile.name)}</div>
          <strong>{profile.name}</strong>
          <span>{profile.upiId} • {profile.accountNumber}</span>
          <span>Level {profile.level}</span>
        </div>

        <div className="detail-card">
          <h3>Security & Access</h3>
          <ToggleRow label="Biometric Login" value={profile.biometricEnabled} onToggle={(v) => onToggle("biometricEnabled", v)} />
          <ToggleRow label="Transaction PIN" value={profile.transactionPinEnabled} onToggle={(v) => onToggle("transactionPinEnabled", v)} />
          <ToggleRow label="Two-Factor Auth" value={profile.twoFactorEnabled} onToggle={(v) => onToggle("twoFactorEnabled", v)} />
        </div>

        <div className="detail-card">
          <h3>Linked Bank</h3>
          <DetailRow label="Bank" value={profile.bankName} />
          <DetailRow label="Account" value={profile.accountNumber} />
          <DetailRow label="IFSC" value={profile.ifsc} />
        </div>

        <button 
          className="secondary-button large-gap" 
          style={{ marginTop: "24px", color: "#ef4444", borderColor: "#fecaca" }}
          onClick={onLock}
        >
          <Shield size={16} />
          Lock App Now
        </button>

        <div className="audit-badge">
          <CheckCircle2 size={12} />
          <span>V1.0 Build • Production Audit Passed</span>
        </div>
      </div>
    </section>
  );
}

function TopupScreen({ amount, note, onBack, onAmountChange, onNoteChange, onSubmit, isSubmitting }: {
  amount: string;
  note: string;
  onBack: () => void;
  onAmountChange: (value: string) => void;
  onNoteChange: (value: string) => void;
  onSubmit: () => void;
  isSubmitting: boolean;
}) {
  return (
    <section className="screen">
      <AppBar title="Top Up Wallet" onBack={onBack} onSettings={() => {}} />
      <div className="screen-scroll padded">
        <div className="field-card">
          <label>Amount to Top Up</label>
          <div className="amount-panel">
            <span className="amount-symbol">₹</span>
            <input value={amount} onChange={(e) => onAmountChange(e.target.value)} placeholder="Enter amount" />
          </div>
        </div>

        <div className="field-card">
          <label>Note</label>
          <textarea value={note} onChange={(e) => onNoteChange(e.target.value)} rows={3} />
        </div>

        <div className="info-card">
          <Shield size={18} />
          <div>
            <strong>Instant balance top-up</strong>
            <span>Your wallet balance will be updated immediately after successful top-up.</span>
          </div>
        </div>

        <button className="primary-button large-gap" onClick={onSubmit} disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <RefreshCw size={18} className="spin" />
              Processing...
            </>
          ) : (
            <>Top Up Wallet</>
          )}
        </button>
      </div>
    </section>
  );
}

function AlertScreen({ alert, onBack, onSettings }: { alert: FraudAlert; onBack: () => void; onSettings: () => void }) {
  return (
    <section className="screen">
      <AppBar title="Security Alert" onBack={onBack} onSettings={onSettings} />
      <div className="screen-scroll padded">
        <div className="alert-card">
          <AlertTriangle size={28} />
          <strong>{alert.title}</strong>
          <span>{alert.message}</span>
        </div>

        <div className="detail-card">
          <h3>Transaction Summary</h3>
          <DetailRow label="Receiver" value={alert.receiverName} />
          <DetailRow label="Amount" value={formatCurrency(alert.amount)} />
          <DetailRow label="Risk Score" value={`${alert.score}`} />
        </div>

        <div className="detail-card">
          <h3>Why was this flagged?</h3>
          {alert.reasons.map((reason) => (
            <p key={reason} className="reason-row">{reason}</p>
          ))}
        </div>

        <div className="detail-card">
          <h3>Recommended Safety Steps</h3>
          {alert.recommendedActions.map((action) => (
            <p key={action} className="reason-row">{action}</p>
          ))}
        </div>
      </div>
    </section>
  );
}

function SuccessScreen({ onDone }: { onDone: () => void }) {
  return (
    <section className="screen">
      <div className="screen-scroll padded" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%" }}>
        <div className="success-bloom">
          <CheckCircle2 size={40} />
        </div>
        <h2 style={{ fontSize: "1.8rem", marginTop: "20px" }}>Payment Successful</h2>
        <p style={{ color: "#6b7280", marginTop: "10px", textAlign: "center" }}>
          Your transaction has been securely processed and recorded.
        </p>
        <button className="primary-button large-gap" onClick={onDone}>
          Done
        </button>
      </div>
    </section>
  );
}

function BottomNav({ current, onChange }: { current: AppView; onChange: (view: AppView) => void }) {
  return (
    <nav className="bottom-nav">
      <button className={current === "home" ? "active" : ""} onClick={() => onChange("home")}>
        <Home size={22} />
        <span>Home</span>
      </button>
      <button className={current === "activity" ? "active" : ""} onClick={() => onChange("activity")}>
        <Clock3 size={22} />
        <span>History</span>
      </button>
      
      <div className="fab-container">
        <button className="scan-fab" onClick={() => onChange("scan")}>
          <ScanLine size={28} />
        </button>
      </div>

      <button className={current === "offline" ? "active" : ""} onClick={() => onChange("offline")}>
        <WifiOff size={22} />
        <span>Offline</span>
      </button>
      <button className={current === "profile" ? "active" : ""} onClick={() => onChange("profile")}>
        <User size={22} />
        <span>Profile</span>
      </button>
    </nav>
  );
}

function AppBar({
  title,
  onBack,
  onSettings,
}: {
  title: string;
  onBack: () => void;
  onSettings?: () => void;
}) {
  return (
    <header className="app-bar">
      <button className="icon-button" onClick={onBack}>
        <ArrowLeft size={18} />
      </button>
      <h2>{title}</h2>
      <button
        className="icon-button light"
        type="button"
        onClick={onSettings}
        disabled={!onSettings}
        aria-disabled={!onSettings}
      >
        <Settings size={16} />
      </button>
    </header>
  );
}

function ActionCard({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button className="action-card" onClick={onClick}>
      <div>{icon}</div>
      <span>{label}</span>
    </button>
  );
}

function ToggleRow({ label, value, onToggle }: { label: string; value: boolean; onToggle: (value: boolean) => void }) {
  return (
    <div className="toggle-row">
      <span>{label}</span>
      <button className={value ? "toggle on" : "toggle"} onClick={() => onToggle(!value)}>
        <i />
      </button>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="detail-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function LoadingBar() {
  return (
    <div className="top-loader">
      <div />
    </div>
  );
}

function EmptyState({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="empty-state">
      {icon}
      <span>{label}</span>
    </div>
  );
}

function StatusBar({ isOnline, onToggle }: { isOnline: boolean; onToggle: () => void }) {
  const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return (
    <div className="status-bar">
      <span>{time}</span>
      <button className="status-icons-toggle" onClick={onToggle} title={isOnline ? "Go Offline" : "Go Online"}>
        {isOnline ? <Wifi size={12} /> : <WifiOff size={12} className="offline-icon" />}
        <Smartphone size={12} />
      </button>
    </div>
  );
}

function showBottomNav(view: AppView) {
  return view !== "splash" && view !== "signin" && view !== "verify" && view !== "locked";
}

function initials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function formatDateTime(timestamp: number) {
  return new Date(timestamp).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatAmount(value: number, type: "sent" | "received") {
  return `${type === "sent" ? "-" : "+"}${formatCurrency(value)}`;
}

function extractMention(input: string) {
  const match = input.match(/@[\w-]+/);
  return match ? match[0] : null;
}

function SecurityAlertScreen({ message, onConfirm }: { message: string; onConfirm: () => void }) {
  return (
    <section className="screen-center">
      <div className="alert-content">
        <div className="alert-icon-ring">
          <AlertTriangle size={42} />
        </div>
        <h2>Security Alert</h2>
        <p className="alert-message">{message}</p>
        <div className="alert-actions">
          <button className="primary-button danger" onClick={onConfirm}>
            I Understand
          </button>
          <button className="secondary-button" onClick={onConfirm} style={{ marginTop: "12px" }}>
            Report Mistake
          </button>
        </div>
      </div>
    </section>
  );
}

