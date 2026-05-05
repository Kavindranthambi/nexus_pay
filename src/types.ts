export interface User {
  id: string;
  name: string;
  phone: string;
  upiId: string;
  balance: number;
  avatar: string;
  bankName: string;
  accountNumber: string;
  ifsc: string;
  deviceFingerprint: string;
  biometricEnabled: boolean;
  createdAt: number;
}

export interface Transaction {
  id: string;
  sender: string;
  senderName: string;
  receiver: string;
  receiverName: string;
  amount: number;
  timestamp: number;
  type: 'sent' | 'received';
  status: 'pending' | 'completed' | 'failed' | 'syncing' | 'flagged';
  upiId: string;
  method: 'upi' | 'qr' | 'phone' | 'bank';
  note: string;
  blockHash?: string;
  blockNumber?: number;
  fraudScore?: number;
  isOffline: boolean;
  encrypted: boolean;
}

export interface Block {
  index: number;
  timestamp: number;
  transactions: string[];
  previousHash: string;
  hash: string;
  nonce: number;
  merkleRoot: string;
  validator: string;
}

export interface FraudReport {
  transactionId: string;
  score: number;
  factors: FraudFactor[];
  recommendation: 'allow' | 'verify' | 'block';
  timestamp: number;
  mlModel: string;
}

export interface FraudFactor {
  name: string;
  weight: number;
  value: string;
  risk: 'low' | 'medium' | 'high';
}

export interface Contact {
  name: string;
  phone: string;
  upiId: string;
  avatar: string;
  color: string;
}

export type AppScreen = 'home' | 'payment' | 'qr' | 'history' | 'profile';
export type PaymentMethod = 'upi' | 'phone' | 'qr' | 'bank';
export type DashboardTab = 'architecture' | 'blockchain' | 'fraud' | 'sync';
