import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { User, Transaction, Block, FraudReport, Contact, AppScreen, DashboardTab } from './types';
import { BlockchainService, FraudDetectionService, OfflineLedgerService, SyncService, generateId, SyncLogEntry } from './services';

interface AppState {
  user: User;
  transactions: Transaction[];
  blocks: Block[];
  fraudReports: FraudReport[];
  contacts: Contact[];
  currentScreen: AppScreen;
  dashboardTab: DashboardTab;
  isOnline: boolean;
  isSyncing: boolean;
  syncLog: SyncLogEntry[];
  setScreen: (s: AppScreen) => void;
  setDashboardTab: (t: DashboardTab) => void;
  toggleOnline: () => void;
  sendMoney: (receiver: string, receiverName: string, amount: number, method: 'upi' | 'qr' | 'phone' | 'bank', note: string) => Promise<{ tx: Transaction; fraud: FraudReport }>;
  syncOffline: () => Promise<void>;
  refreshBlocks: () => void;
}

const defaultUser: User = {
  id: 'usr_001',
  name: 'Rahul Sharma',
  phone: '+91 98765 43210',
  upiId: 'rahul@securepay',
  balance: 45250.75,
  avatar: 'RS',
  bankName: 'State Bank of India',
  accountNumber: 'XXXX XXXX 4521',
  ifsc: 'SBIN0001234',
  deviceFingerprint: 'fp_a3b8c9d2e1f0',
  biometricEnabled: true,
  createdAt: Date.now() - 30 * 86400000,
};

const defaultContacts: Contact[] = [
  { name: 'Priya M.', phone: '+91 99887 76655', upiId: 'priya@securepay', avatar: 'PM', color: '#EC4899' },
  { name: 'Amit K.', phone: '+91 88776 65544', upiId: 'amit@securepay', avatar: 'AK', color: '#8B5CF6' },
  { name: 'Sneha R.', phone: '+91 77665 54433', upiId: 'sneha@securepay', avatar: 'SR', color: '#06B6D4' },
  { name: 'Vikram S.', phone: '+91 66554 43322', upiId: 'vikram@securepay', avatar: 'VS', color: '#F59E0B' },
  { name: 'Neha G.', phone: '+91 55443 32211', upiId: 'neha@securepay', avatar: 'NG', color: '#10B981' },
  { name: 'Arjun P.', phone: '+91 44332 21100', upiId: 'arjun@securepay', avatar: 'AP', color: '#EF4444' },
];

const initialTransactions: Transaction[] = [
  { id: 'tx_init001', sender: 'rahul@securepay', senderName: 'Rahul Sharma', receiver: 'priya@securepay', receiverName: 'Priya M.', amount: 1500, timestamp: Date.now() - 3600000, type: 'sent', status: 'completed', upiId: 'priya@securepay', method: 'upi', note: 'Dinner split', blockHash: 'a1b2c3...', blockNumber: 1, fraudScore: 8, isOffline: false, encrypted: false },
  { id: 'tx_init002', sender: 'amit@securepay', senderName: 'Amit K.', receiver: 'rahul@securepay', receiverName: 'Rahul Sharma', amount: 5000, timestamp: Date.now() - 7200000, type: 'received', status: 'completed', upiId: 'amit@securepay', method: 'upi', note: 'Freelance payment', blockHash: 'b2c3d4...', blockNumber: 1, fraudScore: 5, isOffline: false, encrypted: false },
  { id: 'tx_init003', sender: 'rahul@securepay', senderName: 'Rahul Sharma', receiver: 'sneha@securepay', receiverName: 'Sneha R.', amount: 2200, timestamp: Date.now() - 18000000, type: 'sent', status: 'completed', upiId: 'sneha@securepay', method: 'phone', note: 'Birthday gift', blockHash: 'c3d4e5...', blockNumber: 2, fraudScore: 12, isOffline: false, encrypted: false },
  { id: 'tx_init004', sender: 'vikram@securepay', senderName: 'Vikram S.', receiver: 'rahul@securepay', receiverName: 'Rahul Sharma', amount: 800, timestamp: Date.now() - 43200000, type: 'received', status: 'completed', upiId: 'vikram@securepay', method: 'qr', note: 'Coffee', blockHash: 'd4e5f6...', blockNumber: 2, fraudScore: 3, isOffline: false, encrypted: false },
  { id: 'tx_init005', sender: 'rahul@securepay', senderName: 'Rahul Sharma', receiver: 'neha@securepay', receiverName: 'Neha G.', amount: 12000, timestamp: Date.now() - 86400000, type: 'sent', status: 'completed', upiId: 'neha@securepay', method: 'bank', note: 'Rent share', blockHash: 'e5f6g7...', blockNumber: 3, fraudScore: 18, isOffline: false, encrypted: false },
  { id: 'tx_init006', sender: 'arjun@securepay', senderName: 'Arjun P.', receiver: 'rahul@securepay', receiverName: 'Rahul Sharma', amount: 3500, timestamp: Date.now() - 172800000, type: 'received', status: 'completed', upiId: 'arjun@securepay', method: 'upi', note: 'Project work', blockHash: 'f6g7h8...', blockNumber: 3, fraudScore: 6, isOffline: false, encrypted: false },
];

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(defaultUser);
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [fraudReports, setFraudReports] = useState<FraudReport[]>([]);
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('home');
  const [dashboardTab, setDashboardTab] = useState<DashboardTab>('architecture');
  const [isOnline, setIsOnline] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncLog, setSyncLog] = useState<SyncLogEntry[]>([]);

  const blockchainRef = useRef(new BlockchainService());
  const fraudDetectorRef = useRef(new FraudDetectionService());
  const syncServiceRef = useRef(new SyncService(blockchainRef.current));

  useEffect(() => {
    const timer = setTimeout(() => {
      setBlocks(blockchainRef.current.getChain());
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const refreshBlocks = useCallback(() => {
    setBlocks(blockchainRef.current.getChain());
    setSyncLog(syncServiceRef.current.getSyncLog());
  }, []);

  const sendMoney = useCallback(async (receiver: string, receiverName: string, amount: number, method: 'upi' | 'qr' | 'phone' | 'bank', note: string) => {
    const tx: Transaction = {
      id: generateId(),
      sender: user.upiId,
      senderName: user.name,
      receiver,
      receiverName,
      amount,
      timestamp: Date.now(),
      type: 'sent',
      status: 'pending',
      upiId: receiver,
      method,
      note,
      isOffline: !isOnline,
      encrypted: !isOnline,
    };

    const fraudReport = fraudDetectorRef.current.analyzeTransaction(tx, transactions);
    tx.fraudScore = fraudReport.score;

    if (!isOnline) {
      OfflineLedgerService.saveTransaction(tx);
      tx.status = 'pending';
    } else if (fraudReport.recommendation === 'block') {
      tx.status = 'flagged';
    } else {
      tx.status = 'completed';
      blockchainRef.current.addTransaction(tx.id);
      const block = await blockchainRef.current.processPendingTransactions();
      if (block) {
        tx.blockHash = block.hash;
        tx.blockNumber = block.index;
      }
    }

    if (tx.status === 'completed') {
      setUser(prev => ({ ...prev, balance: prev.balance - amount }));
    }

    setTransactions(prev => [tx, ...prev]);
    setFraudReports(prev => [fraudReport, ...prev]);
    setBlocks(blockchainRef.current.getChain());

    return { tx, fraud: fraudReport };
  }, [user, transactions, isOnline]);

  const syncOffline = useCallback(async () => {
    if (!isOnline || isSyncing) return;
    setIsSyncing(true);
    const result = await syncServiceRef.current.syncAllOffline();
    setSyncLog(syncServiceRef.current.getSyncLog());
    setBlocks(blockchainRef.current.getChain());

    if (result.synced > 0) {
      setTransactions(prev => prev.map(tx => {
        if (tx.isOffline && tx.status === 'pending') {
          return { ...tx, status: 'completed', isOffline: false };
        }
        return tx;
      }));
    }
    setIsSyncing(false);
  }, [isOnline, isSyncing]);

  const toggleOnline = useCallback(() => {
    setIsOnline(prev => !prev);
  }, []);

  return (
    <AppContext.Provider value={{
      user, transactions, blocks, fraudReports, contacts: defaultContacts,
      currentScreen, dashboardTab, isOnline, isSyncing, syncLog,
      setScreen: setCurrentScreen, setDashboardTab, toggleOnline,
      sendMoney, syncOffline, refreshBlocks,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
