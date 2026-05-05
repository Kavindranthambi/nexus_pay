import React, { useState } from 'react';
import { useApp } from './context';
import { AppScreen, Transaction } from './types';
import { QRCodeSVG } from 'qrcode.react';
import {
  Home, QrCode, Clock, User, ArrowUpRight, ArrowDownLeft,
  ScanLine, Phone, Building2, Shield, Lock,
  Wifi, WifiOff, ChevronLeft, ChevronRight, RefreshCw, Fingerprint,
  Bell, Copy, Share2, CheckCircle, XCircle,
  Eye, EyeOff, IndianRupee, Smartphone, Link2,
  Zap, ShoppingBag, Fuel, Lightbulb
} from 'lucide-react';

// ===== BOTTOM NAVIGATION =====
function BottomNav() {
  const { currentScreen, setScreen } = useApp();
  const tabs: { id: AppScreen; icon: React.ReactNode; label: string }[] = [
    { id: 'home', icon: <Home size={20} />, label: 'Home' },
    { id: 'qr', icon: <QrCode size={20} />, label: 'QR Pay' },
    { id: 'history', icon: <Clock size={20} />, label: 'History' },
    { id: 'profile', icon: <User size={20} />, label: 'Profile' },
  ];
  return (
    <div className="flex items-center justify-around bg-white border-t border-gray-100 py-2 px-2">
      {tabs.map(tab => (
        <button key={tab.id} onClick={() => setScreen(tab.id)}
          className={`flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl transition-all duration-200 ${
            currentScreen === tab.id ? 'text-indigo-600 bg-indigo-50' : 'text-gray-400 hover:text-gray-600'
          }`}>
          {tab.icon}
          <span className="text-[10px] font-medium">{tab.label}</span>
        </button>
      ))}
    </div>
  );
}

// ===== STATUS BAR =====
function StatusBar() {
  const { isOnline } = useApp();
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return (
    <div className="flex items-center justify-between px-5 py-1.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-medium">
      <span>{time}</span>
      <div className="flex items-center gap-1.5">
        {isOnline ? <Wifi size={12} /> : <WifiOff size={12} className="text-yellow-300" />}
        <div className="flex gap-0.5">
          <div className="w-1 h-2.5 bg-white rounded-full" />
          <div className="w-1 h-3 bg-white rounded-full" />
          <div className="w-1 h-3.5 bg-white rounded-full" />
          <div className="w-1 h-4 bg-white rounded-full" />
        </div>
        <span className="ml-1">87%</span>
      </div>
    </div>
  );
}

// ===== HOME SCREEN =====
function HomeScreen() {
  const { user, transactions, contacts, setScreen, isOnline, toggleOnline, syncOffline, isSyncing } = useApp();
  const recentTx = transactions.slice(0, 5);
  const pendingCount = transactions.filter(t => t.isOffline && t.status === 'pending').length;

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-4 pb-4 pt-2">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur flex items-center justify-center text-white font-bold text-sm">
              {user.avatar}
            </div>
            <div>
              <p className="text-white/70 text-xs">Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'} 👋</p>
              <p className="text-white font-semibold text-sm">{user.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={toggleOnline}
              className={`p-2 rounded-full ${isOnline ? 'bg-white/20' : 'bg-yellow-400/30'}`}>
              {isOnline ? <Wifi size={16} className="text-white" /> : <WifiOff size={16} className="text-yellow-300" />}
            </button>
            <button className="p-2 rounded-full bg-white/20 relative">
              <Bell size={16} className="text-white" />
              <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-red-500 rounded-full border border-indigo-600" />
            </button>
          </div>
        </div>

        {/* Balance Card */}
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-4 border border-white/20">
          <div className="flex items-center justify-between mb-1">
            <p className="text-white/70 text-xs font-medium">Total Balance</p>
            <div className="flex items-center gap-1 bg-green-400/20 px-2 py-0.5 rounded-full">
              <Shield size={10} className="text-green-300" />
              <span className="text-green-300 text-[10px] font-medium">Secured</span>
            </div>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-white/70 text-lg">₹</span>
            <span className="text-white text-3xl font-bold tracking-tight">{user.balance.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <Building2 size={12} className="text-white/60" />
            <span className="text-white/60 text-xs">{user.bankName} • {user.accountNumber}</span>
          </div>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar">
        {/* Offline Banner */}
        {!isOnline && (
          <div className="mx-4 mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-center gap-3 animate-fadeIn">
            <WifiOff size={18} className="text-amber-500 shrink-0" />
            <div className="flex-1">
              <p className="text-amber-800 text-xs font-semibold">Offline Mode Active</p>
              <p className="text-amber-600 text-[10px]">Transactions will sync when online</p>
            </div>
            {pendingCount > 0 && (
              <span className="bg-amber-200 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full">{pendingCount}</span>
            )}
          </div>
        )}

        {/* Sync Banner */}
        {isOnline && pendingCount > 0 && (
          <button onClick={syncOffline} disabled={isSyncing}
            className="mx-4 mt-3 bg-indigo-50 border border-indigo-200 rounded-xl p-3 flex items-center gap-3 w-[calc(100%-2rem)] animate-fadeIn">
            <RefreshCw size={18} className={`text-indigo-500 shrink-0 ${isSyncing ? 'animate-spin' : ''}`} />
            <div className="flex-1 text-left">
              <p className="text-indigo-800 text-xs font-semibold">{isSyncing ? 'Syncing...' : `${pendingCount} offline transaction(s)`}</p>
              <p className="text-indigo-600 text-[10px]">{isSyncing ? 'Recording to blockchain' : 'Tap to sync to blockchain'}</p>
            </div>
          </button>
        )}

        {/* Quick Actions */}
        <div className="px-4 mt-4">
          <p className="text-gray-800 text-sm font-semibold mb-3">Quick Actions</p>
          <div className="grid grid-cols-4 gap-3">
            {[
              { icon: <ScanLine size={22} />, label: 'Scan QR', color: 'from-blue-500 to-blue-600', action: () => setScreen('qr') },
              { icon: <User size={22} />, label: 'Pay Contact', color: 'from-emerald-500 to-emerald-600', action: () => setScreen('payment') },
              { icon: <Phone size={22} />, label: 'Pay Phone', color: 'from-orange-500 to-orange-600', action: () => setScreen('payment') },
              { icon: <Building2 size={22} />, label: 'Bank', color: 'from-purple-500 to-purple-600', action: () => setScreen('payment') },
            ].map((item, i) => (
              <button key={i} onClick={item.action} className="flex flex-col items-center gap-2">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white shadow-lg shadow-${item.color.split('-')[1]}-500/20`}>
                  {item.icon}
                </div>
                <span className="text-[10px] font-medium text-gray-600">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Services */}
        <div className="px-4 mt-5">
          <p className="text-gray-800 text-sm font-semibold mb-3">Services</p>
          <div className="grid grid-cols-4 gap-3">
            {[
              { icon: <Lightbulb size={18} />, label: 'Electricity', bg: 'bg-yellow-100', color: 'text-yellow-600' },
              { icon: <Smartphone size={18} />, label: 'Recharge', bg: 'bg-blue-100', color: 'text-blue-600' },
              { icon: <ShoppingBag size={18} />, label: 'Shopping', bg: 'bg-pink-100', color: 'text-pink-600' },
              { icon: <Fuel size={18} />, label: 'Fuel', bg: 'bg-green-100', color: 'text-green-600' },
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center gap-1.5">
                <div className={`w-11 h-11 rounded-xl ${item.bg} flex items-center justify-center ${item.color}`}>
                  {item.icon}
                </div>
                <span className="text-[10px] font-medium text-gray-500">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* People */}
        <div className="px-4 mt-5">
          <p className="text-gray-800 text-sm font-semibold mb-3">People</p>
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-1">
            {contacts.map((c, i) => (
              <button key={i} onClick={() => setScreen('payment')} className="flex flex-col items-center gap-1.5 shrink-0">
                <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold text-sm shadow-md"
                  style={{ backgroundColor: c.color }}>
                  {c.avatar}
                </div>
                <span className="text-[10px] font-medium text-gray-600 w-14 text-center truncate">{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Promo Banner */}
        <div className="px-4 mt-5">
          <div className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl p-4 text-white">
            <div className="flex items-center gap-2 mb-1">
              <Zap size={14} />
              <span className="text-xs font-bold">BLOCKCHAIN SECURED</span>
            </div>
            <p className="text-[10px] text-white/80">All your transactions are immutably recorded on Ethereum blockchain with ML-powered fraud prevention.</p>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="px-4 mt-5 mb-4">
          <div className="flex items-center justify-between mb-3">
            <p className="text-gray-800 text-sm font-semibold">Recent Transactions</p>
            <button onClick={() => setScreen('history')} className="text-indigo-600 text-xs font-medium flex items-center gap-0.5">
              See All <ChevronRight size={14} />
            </button>
          </div>
          <div className="space-y-2">
            {recentTx.map(tx => (
              <TransactionItem key={tx.id} tx={tx} />
            ))}
            {recentTx.length === 0 && (
              <p className="text-center text-gray-400 text-xs py-6">No transactions yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TransactionItem({ tx }: { tx: Transaction }) {
  const isSent = tx.type === 'sent';
  return (
    <div className="bg-white rounded-xl p-3 flex items-center gap-3 shadow-sm border border-gray-50">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
        isSent ? 'bg-red-50' : 'bg-green-50'
      }`}>
        {isSent ? <ArrowUpRight size={18} className="text-red-500" /> : <ArrowDownLeft size={18} className="text-green-500" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-gray-800 text-xs font-semibold truncate">
          {isSent ? tx.receiverName : tx.senderName}
        </p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="text-gray-400 text-[10px]">{tx.note}</span>
          {tx.blockHash && (
            <span className="bg-indigo-50 text-indigo-600 text-[8px] px-1.5 py-0.5 rounded-full font-medium flex items-center gap-0.5">
              <Link2 size={7} /> Chain
            </span>
          )}
          {tx.isOffline && tx.status === 'pending' && (
            <span className="bg-amber-50 text-amber-600 text-[8px] px-1.5 py-0.5 rounded-full font-medium">Offline</span>
          )}
          {tx.status === 'flagged' && (
            <span className="bg-red-50 text-red-600 text-[8px] px-1.5 py-0.5 rounded-full font-medium">Flagged</span>
          )}
        </div>
      </div>
      <div className="text-right">
        <p className={`text-sm font-bold ${isSent ? 'text-red-500' : 'text-green-500'}`}>
          {isSent ? '-' : '+'}₹{tx.amount.toLocaleString()}
        </p>
        <p className="text-gray-400 text-[10px]">{formatTime(tx.timestamp)}</p>
      </div>
    </div>
  );
}

// ===== PAYMENT SCREEN =====
function PaymentScreen() {
  const { setScreen, sendMoney, contacts, isOnline } = useApp();
  const [step, setStep] = useState<'input' | 'amount' | 'pin' | 'processing' | 'result'>('input');
  const [method, setMethod] = useState<'upi' | 'phone'>('upi');
  const [recipient, setRecipient] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [result, setResult] = useState<{ success: boolean; tx?: Transaction; fraudScore?: number } | null>(null);
  const [processingStep, setProcessingStep] = useState(0);

  const selectContact = (c: typeof contacts[0]) => {
    setRecipient(method === 'upi' ? c.upiId : c.phone);
    setRecipientName(c.name);
    setStep('amount');
  };

  const handlePay = async () => {
    setStep('processing');
    setProcessingStep(0);
    
    const steps = [
      'Encrypting transaction data...',
      'Running ML fraud analysis...',
      isOnline ? 'Submitting to smart contract...' : 'Storing in offline ledger...',
      isOnline ? 'Mining blockchain block...' : 'Encrypting local storage...',
      'Finalizing...'
    ];

    for (let i = 0; i < steps.length; i++) {
      setProcessingStep(i);
      await new Promise(r => setTimeout(r, 700));
    }

    const { tx, fraud } = await sendMoney(recipient, recipientName || recipient, parseFloat(amount), method, note || 'Payment');
    setResult({ success: tx.status === 'completed' || tx.status === 'pending', tx, fraudScore: fraud.score });
    setStep('result');
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3 flex items-center gap-3">
        <button onClick={() => setScreen('home')} className="text-white p-1">
          <ChevronLeft size={22} />
        </button>
        <h2 className="text-white font-semibold text-base">Send Money</h2>
        {!isOnline && (
          <span className="ml-auto bg-yellow-400/20 text-yellow-300 text-[10px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
            <WifiOff size={10} /> Offline
          </span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {step === 'input' && (
          <div className="p-4 animate-fadeIn">
            {/* Method Toggle */}
            <div className="flex bg-gray-100 rounded-xl p-1 mb-4">
              <button onClick={() => setMethod('upi')}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${method === 'upi' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500'}`}>
                UPI ID
              </button>
              <button onClick={() => setMethod('phone')}
                className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all ${method === 'phone' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500'}`}>
                Phone Number
              </button>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
              <label className="text-gray-500 text-xs font-medium mb-2 block">
                {method === 'upi' ? 'Enter UPI ID' : 'Enter Phone Number'}
              </label>
              <input
                type="text"
                value={recipient}
                onChange={e => setRecipient(e.target.value)}
                placeholder={method === 'upi' ? 'name@securepay' : '+91 XXXXX XXXXX'}
                className="w-full text-gray-800 text-sm font-medium outline-none border-b-2 border-indigo-100 focus:border-indigo-500 pb-2 transition-colors"
              />
            </div>

            {recipient && (
              <button onClick={() => { setRecipientName(recipient); setStep('amount'); }}
                className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold text-sm mb-4 hover:bg-indigo-700 transition-colors">
                Continue
              </button>
            )}

            <p className="text-gray-800 text-xs font-semibold mb-3">Quick Send</p>
            <div className="space-y-2">
              {contacts.map((c, i) => (
                <button key={i} onClick={() => selectContact(c)}
                  className="w-full bg-white rounded-xl p-3 flex items-center gap-3 shadow-sm border border-gray-50 hover:border-indigo-200 transition-colors text-left">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-xs" style={{ backgroundColor: c.color }}>
                    {c.avatar}
                  </div>
                  <div className="flex-1">
                    <p className="text-gray-800 text-xs font-semibold">{c.name}</p>
                    <p className="text-gray-400 text-[10px]">{method === 'upi' ? c.upiId : c.phone}</p>
                  </div>
                  <ChevronRight size={16} className="text-gray-300" />
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 'amount' && (
          <div className="p-4 animate-fadeIn">
            <div className="text-center mb-6">
              <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center mx-auto mb-2">
                <User size={28} className="text-indigo-600" />
              </div>
              <p className="text-gray-800 font-semibold text-sm">{recipientName}</p>
              <p className="text-gray-400 text-xs">{recipient}</p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 mb-4">
              <label className="text-gray-500 text-xs font-medium mb-3 block text-center">Enter Amount</label>
              <div className="flex items-center justify-center gap-1">
                <span className="text-gray-400 text-3xl">₹</span>
                <input
                  type="number"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="0"
                  className="text-gray-800 text-4xl font-bold outline-none text-center w-40"
                />
              </div>
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 mb-4">
              <input
                type="text"
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="Add a note (optional)"
                className="w-full text-gray-600 text-xs outline-none"
              />
            </div>

            <div className="flex gap-2 mb-4">
              {[100, 500, 1000, 2000].map(a => (
                <button key={a} onClick={() => setAmount(String(a))}
                  className="flex-1 py-2 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-semibold hover:bg-indigo-100 transition-colors">
                  ₹{a}
                </button>
              ))}
            </div>

            {parseFloat(amount) > 0 && (
              <button onClick={() => setStep('pin')}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3.5 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
                <Lock size={16} /> Pay ₹{parseFloat(amount).toLocaleString()}
              </button>
            )}
          </div>
        )}

        {step === 'pin' && (
          <div className="p-4 animate-fadeIn">
            <div className="text-center mb-8 mt-8">
              <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center mx-auto mb-3">
                <Lock size={28} className="text-indigo-600" />
              </div>
              <p className="text-gray-800 font-semibold text-base">Enter UPI PIN</p>
              <p className="text-gray-400 text-xs mt-1">Confirm payment of ₹{parseFloat(amount).toLocaleString()} to {recipientName}</p>
            </div>

            <div className="flex justify-center gap-3 mb-8">
              {[0, 1, 2, 3, 4, 5].map(i => (
                <div key={i} className={`w-10 h-10 rounded-full border-2 flex items-center justify-center transition-all ${
                  pin.length > i ? 'border-indigo-600 bg-indigo-600' : 'border-gray-200'
                }`}>
                  {pin.length > i && (showPin ? (
                    <span className="text-white font-bold text-sm">{pin[i]}</span>
                  ) : (
                    <div className="w-3 h-3 bg-white rounded-full" />
                  ))}
                </div>
              ))}
            </div>

            <button onClick={() => setShowPin(!showPin)} className="flex items-center gap-1 mx-auto text-gray-400 text-xs mb-6">
              {showPin ? <EyeOff size={14} /> : <Eye size={14} />} {showPin ? 'Hide' : 'Show'} PIN
            </button>

            <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
              {[1,2,3,4,5,6,7,8,9,'bio',0,'del'].map((key, i) => (
                <button key={i}
                  onClick={() => {
                    if (key === 'del') setPin(p => p.slice(0, -1));
                    else if (key === 'bio') { setPin('123456'); setTimeout(handlePay, 300); }
                    else {
                      const newPin = pin + key;
                      setPin(newPin);
                      if (newPin.length >= 6) { setPin(newPin); setTimeout(handlePay, 300); }
                    }
                  }}
                  className={`h-14 rounded-2xl font-semibold text-lg transition-all active:scale-95 ${
                    key === 'bio' ? 'bg-indigo-50 text-indigo-600' :
                    key === 'del' ? 'bg-red-50 text-red-500' :
                    'bg-gray-100 text-gray-800 hover:bg-gray-200'
                  }`}>
                  {key === 'bio' ? <Fingerprint size={22} className="mx-auto" /> :
                   key === 'del' ? <ChevronLeft size={22} className="mx-auto" /> :
                   key}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 'processing' && (
          <div className="p-4 flex flex-col items-center justify-center h-full animate-fadeIn">
            <div className="relative w-20 h-20 mb-8">
              <div className="absolute inset-0 rounded-full border-4 border-indigo-200" />
              <div className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
              <div className="absolute inset-3 rounded-full bg-indigo-50 flex items-center justify-center">
                <IndianRupee size={24} className="text-indigo-600" />
              </div>
            </div>
            <p className="text-gray-800 font-semibold text-base mb-2">Processing Payment</p>
            <div className="space-y-2 w-full max-w-xs">
              {['Encrypting transaction data...', 'Running ML fraud analysis...', 
                isOnline ? 'Submitting to smart contract...' : 'Storing in offline ledger...',
                isOnline ? 'Mining blockchain block...' : 'Encrypting local storage...',
                'Finalizing...'
              ].map((text, i) => (
                <div key={i} className={`flex items-center gap-2 transition-all duration-300 ${
                  processingStep >= i ? 'opacity-100' : 'opacity-20'
                }`}>
                  {processingStep > i ? (
                    <CheckCircle size={14} className="text-green-500 shrink-0" />
                  ) : processingStep === i ? (
                    <RefreshCw size={14} className="text-indigo-500 animate-spin shrink-0" />
                  ) : (
                    <div className="w-3.5 h-3.5 rounded-full border border-gray-300 shrink-0" />
                  )}
                  <span className="text-xs text-gray-600">{text}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 'result' && result && (
          <div className="p-4 flex flex-col items-center justify-center h-full animate-slideUp">
            <div className={`w-20 h-20 rounded-full flex items-center justify-center mb-4 ${
              result.success ? 'bg-green-100' : 'bg-red-100'
            }`}>
              {result.success ? (
                <CheckCircle size={40} className="text-green-500" />
              ) : (
                <XCircle size={40} className="text-red-500" />
              )}
            </div>
            <p className={`font-bold text-xl mb-1 ${result.success ? 'text-green-600' : 'text-red-600'}`}>
              {result.success ? 'Payment Successful!' : 'Payment Blocked'}
            </p>
            <p className="text-gray-500 text-xs mb-6">
              {result.tx?.isOffline ? 'Stored offline • Will sync when online' :
               result.tx?.status === 'flagged' ? 'Suspicious activity detected' :
               'Recorded on blockchain'}
            </p>

            <div className="bg-white rounded-2xl p-4 w-full shadow-sm border border-gray-100 mb-4">
              <div className="flex justify-between text-xs mb-2">
                <span className="text-gray-400">Amount</span>
                <span className="text-gray-800 font-bold">₹{result.tx?.amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-gray-400">To</span>
                <span className="text-gray-800 font-medium">{result.tx?.receiverName}</span>
              </div>
              <div className="flex justify-between text-xs mb-2">
                <span className="text-gray-400">Fraud Score</span>
                <span className={`font-medium ${(result.fraudScore || 0) > 40 ? 'text-red-500' : (result.fraudScore || 0) > 20 ? 'text-amber-500' : 'text-green-500'}`}>
                  {result.fraudScore}% risk
                </span>
              </div>
              {result.tx?.blockHash && (
                <div className="flex justify-between text-xs mb-2">
                  <span className="text-gray-400">Block</span>
                  <span className="text-indigo-600 font-mono text-[10px]">#{result.tx.blockNumber}</span>
                </div>
              )}
              <div className="flex justify-between text-xs">
                <span className="text-gray-400">Status</span>
                <span className={`font-medium ${
                  result.tx?.status === 'completed' ? 'text-green-500' :
                  result.tx?.status === 'pending' ? 'text-amber-500' : 'text-red-500'
                }`}>
                  {result.tx?.status === 'completed' ? '✓ Confirmed' :
                   result.tx?.status === 'pending' ? '⏳ Pending Sync' : '✕ Blocked'}
                </span>
              </div>
            </div>

            <div className="flex gap-3 w-full">
              <button onClick={() => setScreen('home')}
                className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-semibold text-sm hover:bg-indigo-700 transition-colors">
                Done
              </button>
              <button onClick={() => { setStep('input'); setAmount(''); setPin(''); setRecipient(''); setResult(null); }}
                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold text-sm hover:bg-gray-200 transition-colors">
                New Payment
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ===== QR SCREEN =====
function QRScreen() {
  const { user, setScreen } = useApp();
  const [tab, setTab] = useState<'my' | 'scan'>('my');
  const [qrAmount, setQrAmount] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<string | null>(null);

  const qrData = JSON.stringify({
    upiId: user.upiId,
    name: user.name,
    amount: qrAmount || undefined,
    timestamp: Date.now(),
  });

  const startScan = () => {
    setScanning(true);
    setScanResult(null);
    setTimeout(() => {
      setScanResult('priya@securepay');
      setScanning(false);
    }, 3000);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3 flex items-center gap-3">
        <button onClick={() => setScreen('home')} className="text-white p-1"><ChevronLeft size={22} /></button>
        <h2 className="text-white font-semibold text-base">QR Payment</h2>
      </div>

      <div className="flex bg-white border-b border-gray-100">
        <button onClick={() => setTab('my')}
          className={`flex-1 py-3 text-xs font-semibold border-b-2 transition-all ${tab === 'my' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400'}`}>
          My QR Code
        </button>
        <button onClick={() => setTab('scan')}
          className={`flex-1 py-3 text-xs font-semibold border-b-2 transition-all ${tab === 'scan' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400'}`}>
          Scan QR
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-4">
        {tab === 'my' && (
          <div className="animate-fadeIn flex flex-col items-center">
            <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 mb-4 w-full max-w-xs">
              <div className="text-center mb-4">
                <p className="text-gray-800 font-semibold text-sm">{user.name}</p>
                <p className="text-gray-400 text-xs">{user.upiId}</p>
              </div>
              <div className="bg-white p-4 rounded-xl flex justify-center">
                <QRCodeSVG
                  value={qrData}
                  size={180}
                  bgColor="#ffffff"
                  fgColor="#4F46E5"
                  level="M"
                  includeMargin={false}
                />
              </div>
              {qrAmount && (
                <div className="text-center mt-3">
                  <span className="bg-indigo-50 text-indigo-600 text-sm font-bold px-4 py-1.5 rounded-full">
                    ₹{parseFloat(qrAmount).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 w-full max-w-xs mb-4">
              <label className="text-gray-500 text-xs font-medium mb-2 block">Set Amount (optional)</label>
              <input type="number" value={qrAmount} onChange={e => setQrAmount(e.target.value)}
                placeholder="Enter amount" className="w-full text-sm outline-none border-b border-gray-200 pb-2 focus:border-indigo-500" />
            </div>

            <div className="flex gap-3 w-full max-w-xs">
              <button className="flex-1 bg-indigo-50 text-indigo-600 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5">
                <Copy size={14} /> Copy
              </button>
              <button className="flex-1 bg-indigo-50 text-indigo-600 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5">
                <Share2 size={14} /> Share
              </button>
            </div>
          </div>
        )}

        {tab === 'scan' && (
          <div className="animate-fadeIn flex flex-col items-center">
            <div className="bg-gray-900 rounded-2xl overflow-hidden w-full max-w-xs aspect-square relative mb-4">
              {scanning ? (
                <>
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-gray-900/50" />
                  <div className="absolute inset-4 border-2 border-white/30 rounded-xl">
                    <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-indigo-400 rounded-tl-lg" />
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-indigo-400 rounded-tr-lg" />
                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-indigo-400 rounded-bl-lg" />
                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-indigo-400 rounded-br-lg" />
                  </div>
                  <div className="absolute left-4 right-4 h-0.5 bg-gradient-to-r from-transparent via-indigo-400 to-transparent animate-scanLine" />
                  <div className="absolute bottom-4 left-0 right-0 text-center">
                    <p className="text-white/70 text-xs">Scanning for QR code...</p>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center h-full">
                  <ScanLine size={48} className="text-gray-600 mb-3" />
                  <p className="text-gray-500 text-xs">Tap to start scanning</p>
                </div>
              )}
            </div>

            {!scanning && !scanResult && (
              <button onClick={startScan}
                className="bg-indigo-600 text-white py-3 px-8 rounded-xl font-semibold text-sm hover:bg-indigo-700 transition-colors flex items-center gap-2">
                <ScanLine size={18} /> Start Scanning
              </button>
            )}

            {scanResult && (
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 w-full max-w-xs animate-slideUp">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle size={18} className="text-green-500" />
                  <p className="text-green-800 text-xs font-semibold">QR Code Detected!</p>
                </div>
                <p className="text-green-600 text-xs mb-3">UPI ID: {scanResult}</p>
                <button onClick={() => setScreen('payment')}
                  className="w-full bg-green-600 text-white py-2.5 rounded-xl text-xs font-semibold hover:bg-green-700 transition-colors">
                  Pay {scanResult}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ===== HISTORY SCREEN =====
function HistoryScreen() {
  const { transactions, setScreen } = useApp();
  const [filter, setFilter] = useState<'all' | 'sent' | 'received' | 'pending'>('all');
  
  const filtered = transactions.filter(tx => {
    if (filter === 'all') return true;
    if (filter === 'sent') return tx.type === 'sent';
    if (filter === 'received') return tx.type === 'received';
    if (filter === 'pending') return tx.status === 'pending' || tx.status === 'flagged';
    return true;
  });

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3 flex items-center gap-3">
        <button onClick={() => setScreen('home')} className="text-white p-1"><ChevronLeft size={22} /></button>
        <h2 className="text-white font-semibold text-base">Transaction History</h2>
      </div>

      <div className="flex gap-2 p-3 bg-white border-b border-gray-100">
        {(['all', 'sent', 'received', 'pending'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full text-[10px] font-semibold transition-all capitalize ${
              filter === f ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-500'
            }`}>
            {f} {f !== 'all' && `(${transactions.filter(t => 
              f === 'sent' ? t.type === 'sent' : f === 'received' ? t.type === 'received' : t.status === 'pending' || t.status === 'flagged'
            ).length})`}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-4 space-y-2">
        {filtered.map(tx => (
          <div key={tx.id} className="bg-white rounded-xl p-3 shadow-sm border border-gray-50 animate-fadeIn">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                tx.type === 'sent' ? 'bg-red-50' : 'bg-green-50'
              }`}>
                {tx.type === 'sent' ? <ArrowUpRight size={18} className="text-red-500" /> : <ArrowDownLeft size={18} className="text-green-500" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-gray-800 text-xs font-semibold truncate">
                  {tx.type === 'sent' ? tx.receiverName : tx.senderName}
                </p>
                <p className="text-gray-400 text-[10px] truncate">{tx.note} • {tx.method.toUpperCase()}</p>
              </div>
              <div className="text-right shrink-0">
                <p className={`text-sm font-bold ${tx.type === 'sent' ? 'text-red-500' : 'text-green-500'}`}>
                  {tx.type === 'sent' ? '-' : '+'}₹{tx.amount.toLocaleString()}
                </p>
                <p className="text-gray-400 text-[10px]">{formatTime(tx.timestamp)}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 mt-2 pt-2 border-t border-gray-50">
              <span className={`text-[8px] px-2 py-0.5 rounded-full font-medium ${
                tx.status === 'completed' ? 'bg-green-50 text-green-600' :
                tx.status === 'pending' ? 'bg-amber-50 text-amber-600' :
                tx.status === 'flagged' ? 'bg-red-50 text-red-600' : 'bg-gray-50 text-gray-500'
              }`}>
                {tx.status.toUpperCase()}
              </span>
              {tx.blockHash && (
                <span className="text-[8px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 font-medium flex items-center gap-0.5">
                  <Link2 size={7} /> Block #{tx.blockNumber}
                </span>
              )}
              {tx.isOffline && (
                <span className="text-[8px] px-2 py-0.5 rounded-full bg-amber-50 text-amber-600 font-medium">OFFLINE</span>
              )}
              {tx.encrypted && (
                <span className="text-[8px] px-2 py-0.5 rounded-full bg-purple-50 text-purple-600 font-medium flex items-center gap-0.5">
                  <Lock size={7} /> ENCRYPTED
                </span>
              )}
              <span className={`text-[8px] px-2 py-0.5 rounded-full font-medium ml-auto ${
                (tx.fraudScore || 0) > 40 ? 'bg-red-50 text-red-600' :
                (tx.fraudScore || 0) > 20 ? 'bg-amber-50 text-amber-600' : 'bg-green-50 text-green-600'
              }`}>
                ML: {tx.fraudScore || 0}%
              </span>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12">
            <Clock size={32} className="text-gray-300 mx-auto mb-2" />
            <p className="text-gray-400 text-xs">No transactions found</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ===== PROFILE SCREEN =====
function ProfileScreen() {
  const { user, setScreen, isOnline, toggleOnline } = useApp();
  const [biometric, setBiometric] = useState(true);
  const [deviceLock, setDeviceLock] = useState(true);
  const [antiTheft, setAntiTheft] = useState(true);

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-3 flex items-center gap-3">
        <button onClick={() => setScreen('home')} className="text-white p-1"><ChevronLeft size={22} /></button>
        <h2 className="text-white font-semibold text-base">Profile & Settings</h2>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar">
        {/* Profile Card */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-4 pb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur flex items-center justify-center text-white font-bold text-xl">
              {user.avatar}
            </div>
            <div>
              <p className="text-white font-bold text-base">{user.name}</p>
              <p className="text-white/70 text-xs">{user.phone}</p>
              <p className="text-white/70 text-xs">{user.upiId}</p>
            </div>
          </div>
        </div>

        <div className="p-4 space-y-3">
          {/* Bank Account */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-gray-800 text-xs font-semibold mb-3 flex items-center gap-2">
              <Building2 size={14} className="text-indigo-600" /> Bank Account
            </p>
            <div className="space-y-2">
              <div className="flex justify-between text-xs"><span className="text-gray-400">Bank</span><span className="text-gray-700 font-medium">{user.bankName}</span></div>
              <div className="flex justify-between text-xs"><span className="text-gray-400">Account</span><span className="text-gray-700 font-medium">{user.accountNumber}</span></div>
              <div className="flex justify-between text-xs"><span className="text-gray-400">IFSC</span><span className="text-gray-700 font-medium">{user.ifsc}</span></div>
            </div>
          </div>

          {/* Security */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-gray-800 text-xs font-semibold mb-3 flex items-center gap-2">
              <Shield size={14} className="text-indigo-600" /> Security Settings
            </p>
            <div className="space-y-3">
              <Toggle label="Biometric Login" sublabel="Fingerprint / Face ID" icon={<Fingerprint size={16} />} value={biometric} onChange={setBiometric} />
              <Toggle label="Device Lock" sublabel="Require PIN on app open" icon={<Lock size={16} />} value={deviceLock} onChange={setDeviceLock} />
              <Toggle label="Anti-Theft Protection" sublabel="Remote device wipe" icon={<Smartphone size={16} />} value={antiTheft} onChange={setAntiTheft} />
            </div>
          </div>

          {/* Network */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-gray-800 text-xs font-semibold mb-3 flex items-center gap-2">
              <Wifi size={14} className="text-indigo-600" /> Network
            </p>
            <Toggle label="Online Mode" sublabel={isOnline ? 'Connected to blockchain' : 'Offline - local storage'} icon={isOnline ? <Wifi size={16} /> : <WifiOff size={16} />} value={isOnline} onChange={toggleOnline} />
          </div>

          {/* Device Info */}
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <p className="text-gray-800 text-xs font-semibold mb-3 flex items-center gap-2">
              <Smartphone size={14} className="text-indigo-600" /> Device Info
            </p>
            <div className="space-y-2">
              <div className="flex justify-between text-xs"><span className="text-gray-400">Fingerprint</span><span className="text-gray-700 font-mono text-[10px]">{user.deviceFingerprint}</span></div>
              <div className="flex justify-between text-xs"><span className="text-gray-400">Registered</span><span className="text-gray-700 font-medium">{new Date(user.createdAt).toLocaleDateString()}</span></div>
              <div className="flex justify-between text-xs"><span className="text-gray-400">Encryption</span><span className="text-green-600 font-medium">AES-256-GCM</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Toggle({ label, sublabel, icon, value, onChange }: {
  label: string; sublabel: string; icon: React.ReactNode; value: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="text-gray-400">{icon}</div>
      <div className="flex-1">
        <p className="text-gray-700 text-xs font-medium">{label}</p>
        <p className="text-gray-400 text-[10px]">{sublabel}</p>
      </div>
      <button onClick={() => onChange(!value)}
        className={`w-10 h-5.5 rounded-full p-0.5 transition-all duration-300 ${value ? 'bg-indigo-600' : 'bg-gray-200'}`}>
        <div className={`w-4.5 h-4.5 bg-white rounded-full shadow-sm transition-all duration-300 ${value ? 'translate-x-[18px]' : 'translate-x-0'}`}
          style={{ width: '18px', height: '18px', transform: value ? 'translateX(18px)' : 'translateX(0)' }} />
      </button>
    </div>
  );
}

// ===== MOBILE APP CONTAINER =====
export default function MobileApp() {
  const { currentScreen } = useApp();

  return (
    <div className="flex flex-col h-full bg-white overflow-hidden">
      <StatusBar />
      <div className="flex-1 overflow-hidden">
        {currentScreen === 'home' && <HomeScreen />}
        {currentScreen === 'payment' && <PaymentScreen />}
        {currentScreen === 'qr' && <QRScreen />}
        {currentScreen === 'history' && <HistoryScreen />}
        {currentScreen === 'profile' && <ProfileScreen />}
      </div>
      {(currentScreen === 'home' || currentScreen === 'history' || currentScreen === 'profile') && <BottomNav />}
    </div>
  );
}

// ===== UTILS =====
function formatTime(ts: number): string {
  const diff = Date.now() - ts;
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return `${Math.floor(diff / 86400000)}d ago`;
}
