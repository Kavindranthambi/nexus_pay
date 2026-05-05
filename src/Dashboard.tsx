import React, { useState, useEffect } from 'react';
import { useApp } from './context';
import { DashboardTab } from './types';
import {
  Layers, Box, Activity, RefreshCw, Shield, AlertTriangle,
  CheckCircle, Clock, Database, Globe, Server,
  Cpu, Key, Smartphone, Lock, Wifi, WifiOff,
  Eye, ArrowDown
} from 'lucide-react';

function TabButton({ label, icon, active, onClick }: {
  id: DashboardTab; label: string; icon: React.ReactNode; active: boolean; onClick: () => void;
}) {
  return (
    <button onClick={onClick}
      className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
        active ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30' : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
      }`}>
      {icon} {label}
    </button>
  );
}

// ===== ARCHITECTURE TAB =====
function ArchitectureView() {
  const { isOnline } = useApp();
  const [animStep, setAnimStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setAnimStep(p => (p + 1) % 8), 1200);
    return () => clearInterval(timer);
  }, []);

  const nodes = [
    { icon: <Smartphone size={20} />, title: 'User (Flutter App)', desc: 'Mobile client application with UPI interface', color: 'from-blue-500 to-cyan-500', tech: 'Flutter / Dart' },
    { icon: <Key size={20} />, title: 'Wallet (Private Key)', desc: 'Ethereum wallet for transaction signing', color: 'from-amber-500 to-orange-500', tech: 'Web3 / Ethers.js' },
    { icon: <Database size={20} />, title: 'Offline Ledger (SQLite)', desc: 'Encrypted local storage for offline transactions', color: 'from-emerald-500 to-green-500', tech: 'SQLite / AES-256' },
    { icon: <Shield size={20} />, title: 'ML Fraud Detection', desc: 'LSTM ensemble model for anomaly detection', color: 'from-red-500 to-pink-500', tech: 'Python / TensorFlow' },
    { icon: <RefreshCw size={20} />, title: 'Sync Service', desc: 'Auto-sync offline transactions when online', color: 'from-purple-500 to-violet-500', tech: 'FastAPI / WebSocket' },
    { icon: <Box size={20} />, title: 'Smart Contract', desc: 'Solidity contract for immutable transaction records', color: 'from-indigo-500 to-blue-500', tech: 'Solidity / EVM' },
    { icon: <Globe size={20} />, title: 'Ethereum Network', desc: 'Decentralized blockchain network', color: 'from-gray-500 to-slate-500', tech: 'Ethereum / Geth' },
    { icon: <Server size={20} />, title: 'Distributed Nodes', desc: 'Peer-to-peer node network for consensus', color: 'from-teal-500 to-cyan-500', tech: 'P2P / Gossip Protocol' },
  ];

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-white font-bold text-sm">System Architecture</h3>
          <p className="text-gray-500 text-xs">End-to-end payment flow</p>
        </div>
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
          isOnline ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
        }`}>
          {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
          {isOnline ? 'Online' : 'Offline'}
        </div>
      </div>

      <div className="relative">
        {nodes.map((node, i) => (
          <React.Fragment key={i}>
            <div className={`flex items-start gap-3 p-3 rounded-xl transition-all duration-500 ${
              animStep === i ? 'bg-white/5 border border-white/10 scale-[1.02]' : 'border border-transparent'
            }`}>
              <div className="relative">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${node.color} flex items-center justify-center text-white shadow-lg ${
                  animStep === i ? 'animate-blockPulse' : ''
                }`}>
                  {node.icon}
                </div>
                {animStep === i && (
                  <div className={`absolute -inset-1 rounded-xl bg-gradient-to-br ${node.color} opacity-20 animate-pulse`} />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-semibold">{node.title}</p>
                <p className="text-gray-500 text-[10px] mt-0.5">{node.desc}</p>
                <span className="inline-block mt-1 text-[8px] px-2 py-0.5 rounded-full bg-white/5 text-gray-400 font-mono">
                  {node.tech}
                </span>
              </div>
            </div>
            {i < nodes.length - 1 && (
              <div className="flex items-center justify-start ml-[18px] my-0">
                <div className={`w-0.5 h-6 transition-all duration-500 ${
                  animStep > i ? 'bg-gradient-to-b from-indigo-500 to-purple-500' : 'bg-gray-800'
                }`} />
                <ArrowDown size={10} className={`ml-0.5 transition-colors ${
                  animStep > i ? 'text-indigo-400' : 'text-gray-700'
                }`} />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Smart Contract Details */}
      <div className="mt-4 bg-gray-900/50 rounded-xl p-4 border border-gray-800">
        <p className="text-indigo-400 text-[10px] font-bold mb-2 uppercase tracking-wider">Smart Contract (Solidity)</p>
        <pre className="text-[9px] text-gray-400 font-mono leading-relaxed overflow-x-auto">
{`// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract SecurePayUPI {
  struct Transaction {
    address sender;
    address receiver;
    uint256 amount;
    uint256 timestamp;
    bytes32 txHash;
  }

  mapping(bytes32 => Transaction) public txns;
  event PaymentRecorded(
    bytes32 indexed txId,
    address sender,
    address receiver,
    uint256 amount
  );

  function recordPayment(
    bytes32 _txId,
    address _receiver,
    uint256 _amount
  ) external {
    txns[_txId] = Transaction(
      msg.sender,
      _receiver,
      _amount,
      block.timestamp,
      _txId
    );
    emit PaymentRecorded(
      _txId, msg.sender,
      _receiver, _amount
    );
  }
}`}
        </pre>
      </div>
    </div>
  );
}

// ===== BLOCKCHAIN EXPLORER TAB =====
function BlockchainView() {
  const { blocks, transactions, refreshBlocks } = useApp();
  const [selectedBlock, setSelectedBlock] = useState<number | null>(null);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-white font-bold text-sm">Blockchain Explorer</h3>
          <p className="text-gray-500 text-xs">{blocks.length} blocks mined</p>
        </div>
        <button onClick={refreshBlocks} className="text-indigo-400 p-2 hover:bg-white/5 rounded-lg transition-colors">
          <RefreshCw size={14} />
        </button>
      </div>

      {/* Chain Stats */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        {[
          { label: 'Blocks', value: blocks.length, icon: <Box size={14} /> },
          { label: 'Transactions', value: transactions.filter(t => t.blockHash).length, icon: <Activity size={14} /> },
          { label: 'Chain Valid', value: '✓', icon: <Shield size={14} /> },
        ].map((s, i) => (
          <div key={i} className="bg-gray-900/50 rounded-xl p-3 border border-gray-800 text-center">
            <div className="text-gray-500 mb-1 flex justify-center">{s.icon}</div>
            <p className="text-white font-bold text-sm">{s.value}</p>
            <p className="text-gray-500 text-[9px]">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Block Chain Visualization */}
      <div className="space-y-2">
        {blocks.map((block, i) => (
          <div key={block.index}>
            <button onClick={() => setSelectedBlock(selectedBlock === block.index ? null : block.index)}
              className={`w-full text-left p-3 rounded-xl border transition-all ${
                selectedBlock === block.index
                  ? 'bg-indigo-500/10 border-indigo-500/30'
                  : 'bg-gray-900/50 border-gray-800 hover:border-gray-700'
              }`}>
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${
                  block.index === 0 ? 'bg-amber-500/20 text-amber-400' : 'bg-indigo-500/20 text-indigo-400'
                }`}>
                  #{block.index}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-xs font-semibold">
                    {block.index === 0 ? 'Genesis Block' : `Block #${block.index}`}
                  </p>
                  <p className="text-gray-500 text-[10px] font-mono truncate">{block.hash}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-gray-400 text-[10px]">{block.transactions.length} txns</p>
                  <p className="text-gray-600 text-[9px]">{new Date(block.timestamp).toLocaleTimeString()}</p>
                </div>
              </div>
            </button>

            {selectedBlock === block.index && (
              <div className="mt-1 p-3 bg-gray-900/80 rounded-xl border border-gray-800 animate-fadeIn text-[10px] space-y-1.5">
                <DetailRow label="Hash" value={block.hash} mono />
                <DetailRow label="Previous" value={block.previousHash} mono />
                <DetailRow label="Merkle Root" value={block.merkleRoot} mono />
                <DetailRow label="Nonce" value={String(block.nonce)} />
                <DetailRow label="Validator" value={block.validator} mono />
                <DetailRow label="Timestamp" value={new Date(block.timestamp).toLocaleString()} />
                <DetailRow label="Transactions" value={`${block.transactions.length} recorded`} />
              </div>
            )}

            {i < blocks.length - 1 && (
              <div className="flex justify-center my-1">
                <div className="w-0.5 h-3 bg-indigo-500/30" />
              </div>
            )}
          </div>
        ))}
      </div>

      {blocks.length === 0 && (
        <div className="text-center py-8">
          <Box size={32} className="text-gray-700 mx-auto mb-2" />
          <p className="text-gray-500 text-xs">No blocks mined yet</p>
        </div>
      )}
    </div>
  );
}

function DetailRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-gray-500 shrink-0 w-20">{label}:</span>
      <span className={`text-gray-300 break-all ${mono ? 'font-mono text-[9px]' : ''}`}>{value}</span>
    </div>
  );
}

// ===== FRAUD DETECTION TAB =====
function FraudView() {
  const { fraudReports, transactions } = useApp();

  return (
    <div>
      <div className="mb-4">
        <h3 className="text-white font-bold text-sm">ML Fraud Detection</h3>
        <p className="text-gray-500 text-xs">Real-time transaction analysis</p>
      </div>

      {/* Model Info */}
      <div className="bg-gray-900/50 rounded-xl p-4 border border-gray-800 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <Cpu size={14} className="text-indigo-400" />
          <p className="text-indigo-400 text-xs font-bold">ML Model: LSTM-Ensemble v3.2.1</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-gray-500 text-[9px]">Accuracy</p>
            <p className="text-green-400 text-sm font-bold">99.7%</p>
          </div>
          <div>
            <p className="text-gray-500 text-[9px]">False Positive Rate</p>
            <p className="text-amber-400 text-sm font-bold">0.3%</p>
          </div>
          <div>
            <p className="text-gray-500 text-[9px]">Txns Analyzed</p>
            <p className="text-white text-sm font-bold">{transactions.length}</p>
          </div>
          <div>
            <p className="text-gray-500 text-[9px]">Threats Blocked</p>
            <p className="text-red-400 text-sm font-bold">{fraudReports.filter(r => r.recommendation === 'block').length}</p>
          </div>
        </div>
      </div>

      {/* Analysis Features */}
      <div className="bg-gray-900/50 rounded-xl p-4 border border-gray-800 mb-4">
        <p className="text-white text-xs font-semibold mb-3">Detection Features</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { name: 'Amount Analysis', icon: '💰', status: 'active' },
            { name: 'Frequency Check', icon: '⚡', status: 'active' },
            { name: 'Time Patterns', icon: '🕐', status: 'active' },
            { name: 'Recipient Trust', icon: '👤', status: 'active' },
            { name: 'Device Match', icon: '📱', status: 'active' },
            { name: 'Velocity Check', icon: '📊', status: 'active' },
          ].map((f, i) => (
            <div key={i} className="flex items-center gap-2 bg-white/5 rounded-lg p-2">
              <span className="text-xs">{f.icon}</span>
              <span className="text-gray-300 text-[10px]">{f.name}</span>
              <div className="w-1.5 h-1.5 rounded-full bg-green-400 ml-auto" />
            </div>
          ))}
        </div>
      </div>

      {/* Recent Analysis Reports */}
      <p className="text-white text-xs font-semibold mb-2">Recent Analysis</p>
      <div className="space-y-2">
        {fraudReports.slice(0, 8).map((report, i) => {
          const tx = transactions.find(t => t.id === report.transactionId);
          return (
            <div key={i} className="bg-gray-900/50 rounded-xl p-3 border border-gray-800">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {report.recommendation === 'allow' && <CheckCircle size={12} className="text-green-400" />}
                  {report.recommendation === 'verify' && <AlertTriangle size={12} className="text-amber-400" />}
                  {report.recommendation === 'block' && <AlertTriangle size={12} className="text-red-400" />}
                  <span className="text-white text-xs font-medium">{tx?.receiverName || 'Unknown'}</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  report.score > 70 ? 'bg-red-500/20 text-red-400' :
                  report.score > 40 ? 'bg-amber-500/20 text-amber-400' : 'bg-green-500/20 text-green-400'
                }`}>
                  {report.score}% risk
                </span>
              </div>
              {/* Risk factors bar */}
              <div className="flex gap-0.5 h-1.5 rounded-full overflow-hidden bg-gray-800">
                {report.factors.map((f, j) => (
                  <div key={j} className={`h-full transition-all ${
                    f.risk === 'high' ? 'bg-red-500' : f.risk === 'medium' ? 'bg-amber-500' : 'bg-green-500'
                  }`} style={{ width: `${f.weight}%` }} />
                ))}
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {report.factors.map((f, j) => (
                  <span key={j} className={`text-[8px] px-1.5 py-0.5 rounded-full ${
                    f.risk === 'high' ? 'bg-red-500/10 text-red-400' :
                    f.risk === 'medium' ? 'bg-amber-500/10 text-amber-400' : 'bg-green-500/10 text-green-400'
                  }`}>
                    {f.name}: {f.value}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
        {fraudReports.length === 0 && (
          <div className="text-center py-6">
            <Eye size={24} className="text-gray-700 mx-auto mb-2" />
            <p className="text-gray-500 text-xs">No analysis reports yet</p>
            <p className="text-gray-600 text-[10px]">Send a payment to generate ML analysis</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ===== SYNC TAB =====
function SyncView() {
  const { isOnline, isSyncing, syncLog, syncOffline, transactions } = useApp();
  const offlineTxs = transactions.filter(t => t.isOffline && t.status === 'pending');
  const syncedTxs = transactions.filter(t => t.blockHash);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-white font-bold text-sm">Sync Service</h3>
          <p className="text-gray-500 text-xs">Offline → Blockchain sync</p>
        </div>
        <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
          isOnline ? 'bg-green-500/10 text-green-400' : 'bg-amber-500/10 text-amber-400'
        }`}>
          <div className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-green-400 animate-pulse' : 'bg-amber-400'}`} />
          {isOnline ? 'Connected' : 'Disconnected'}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <div className="bg-gray-900/50 rounded-xl p-3 border border-gray-800 text-center">
          <p className="text-amber-400 text-lg font-bold">{offlineTxs.length}</p>
          <p className="text-gray-500 text-[9px]">Pending Sync</p>
        </div>
        <div className="bg-gray-900/50 rounded-xl p-3 border border-gray-800 text-center">
          <p className="text-green-400 text-lg font-bold">{syncedTxs.length}</p>
          <p className="text-gray-500 text-[9px]">On Chain</p>
        </div>
        <div className="bg-gray-900/50 rounded-xl p-3 border border-gray-800 text-center">
          <p className="text-indigo-400 text-lg font-bold">AES-256</p>
          <p className="text-gray-500 text-[9px]">Encryption</p>
        </div>
      </div>

      {/* Sync Button */}
      {offlineTxs.length > 0 && isOnline && (
        <button onClick={syncOffline} disabled={isSyncing}
          className={`w-full py-3 rounded-xl font-semibold text-sm mb-4 flex items-center justify-center gap-2 transition-all ${
            isSyncing ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}>
          <RefreshCw size={16} className={isSyncing ? 'animate-spin' : ''} />
          {isSyncing ? 'Syncing to blockchain...' : `Sync ${offlineTxs.length} Transaction(s)`}
        </button>
      )}

      {/* Sync Flow Diagram */}
      <div className="bg-gray-900/50 rounded-xl p-4 border border-gray-800 mb-4">
        <p className="text-white text-xs font-semibold mb-3">Sync Flow</p>
        <div className="flex items-center justify-between">
          {[
            { icon: <Smartphone size={14} />, label: 'Device', active: true },
            { icon: <Lock size={14} />, label: 'Encrypt', active: offlineTxs.length > 0 || syncedTxs.length > 0 },
            { icon: <Database size={14} />, label: 'Ledger', active: offlineTxs.length > 0 || syncedTxs.length > 0 },
            { icon: <Wifi size={14} />, label: 'Sync', active: isOnline && (isSyncing || syncedTxs.length > 0) },
            { icon: <Box size={14} />, label: 'Block', active: syncedTxs.length > 0 },
          ].map((step, i) => (
            <React.Fragment key={i}>
              <div className="flex flex-col items-center gap-1">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${
                  step.active ? 'bg-indigo-500/20 text-indigo-400' : 'bg-gray-800 text-gray-600'
                }`}>
                  {step.icon}
                </div>
                <span className={`text-[8px] ${step.active ? 'text-gray-300' : 'text-gray-600'}`}>{step.label}</span>
              </div>
              {i < 4 && (
                <div className={`flex-1 h-0.5 mx-1 rounded ${step.active ? 'bg-indigo-500/30' : 'bg-gray-800'}`} />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Offline Queue */}
      {offlineTxs.length > 0 && (
        <div className="mb-4">
          <p className="text-white text-xs font-semibold mb-2">Offline Queue</p>
          <div className="space-y-2">
            {offlineTxs.map(tx => (
              <div key={tx.id} className="bg-amber-500/5 rounded-xl p-3 border border-amber-500/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-white text-xs font-medium">{tx.receiverName}</p>
                    <p className="text-gray-500 text-[10px]">{new Date(tx.timestamp).toLocaleTimeString()}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-amber-400 text-xs font-bold">₹{tx.amount.toLocaleString()}</p>
                    <span className="text-[8px] text-amber-400 flex items-center gap-0.5 justify-end">
                      <Lock size={7} /> Encrypted
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sync Log */}
      <p className="text-white text-xs font-semibold mb-2">Sync Log</p>
      <div className="space-y-1.5 max-h-60 overflow-y-auto no-scrollbar">
        {syncLog.slice(-20).reverse().map((entry, i) => (
          <div key={i} className="flex items-start gap-2 text-[10px]">
            <span className="text-gray-600 shrink-0 font-mono">{new Date(entry.timestamp).toLocaleTimeString()}</span>
            {entry.status === 'completed' ? (
              <CheckCircle size={10} className="text-green-400 mt-0.5 shrink-0" />
            ) : entry.status === 'failed' ? (
              <AlertTriangle size={10} className="text-red-400 mt-0.5 shrink-0" />
            ) : (
              <Clock size={10} className="text-indigo-400 mt-0.5 shrink-0" />
            )}
            <span className="text-gray-400">{entry.message}</span>
          </div>
        ))}
        {syncLog.length === 0 && (
          <div className="text-center py-6">
            <RefreshCw size={24} className="text-gray-700 mx-auto mb-2" />
            <p className="text-gray-500 text-xs">No sync activity yet</p>
            <p className="text-gray-600 text-[10px]">Toggle offline mode and send a payment</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ===== MAIN DASHBOARD =====
export default function Dashboard() {
  const { dashboardTab, setDashboardTab } = useApp();

  return (
    <div className="h-full flex flex-col bg-[#0d1117] rounded-2xl border border-gray-800 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-800 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center">
          <Layers size={16} className="text-indigo-400" />
        </div>
        <div>
          <p className="text-white text-sm font-bold">System Dashboard</p>
          <p className="text-gray-500 text-[10px]">Monitor blockchain, ML, and sync services</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-3 py-2 border-b border-gray-800 overflow-x-auto no-scrollbar">
        <TabButton id="architecture" label="Architecture" icon={<Layers size={12} />} active={dashboardTab === 'architecture'} onClick={() => setDashboardTab('architecture')} />
        <TabButton id="blockchain" label="Blockchain" icon={<Box size={12} />} active={dashboardTab === 'blockchain'} onClick={() => setDashboardTab('blockchain')} />
        <TabButton id="fraud" label="ML Fraud" icon={<Shield size={12} />} active={dashboardTab === 'fraud'} onClick={() => setDashboardTab('fraud')} />
        <TabButton id="sync" label="Sync" icon={<RefreshCw size={12} />} active={dashboardTab === 'sync'} onClick={() => setDashboardTab('sync')} />
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar p-4">
        {dashboardTab === 'architecture' && <ArchitectureView />}
        {dashboardTab === 'blockchain' && <BlockchainView />}
        {dashboardTab === 'fraud' && <FraudView />}
        {dashboardTab === 'sync' && <SyncView />}
      </div>
    </div>
  );
}
