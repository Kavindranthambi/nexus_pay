import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Scan, 
  Send, 
  History, 
  User, 
  Search, 
  Bell, 
  MoreHorizontal, 
  ArrowUpRight, 
  ArrowDownLeft, 
  ChevronRight,
  ShieldCheck,
  Smartphone,
  RefreshCw
} from "lucide-react";

// --- Types & Mock Data ---

type AppTab = "home" | "activity" | "scan" | "profile";

const RECENT_PEOPLE = [
  { id: 1, name: "Elena", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Elena" },
  { id: 2, name: "Marcus", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus" },
  { id: 3, name: "Aria", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Aria" },
  { id: 4, name: "Zayn", avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Zayn" },
];

const TRANSACTIONS = [
  { id: 1, type: "sent", name: "Starbucks", amount: 450, time: "2:30 PM", category: "Food" },
  { id: 2, type: "received", name: "Marcus", amount: 1200, time: "Yesterday", category: "Transfer" },
  { id: 3, type: "sent", name: "Amazon", amount: 2499, time: "Yesterday", category: "Shopping" },
];

// --- Components ---

const GlassCard = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <div className={`bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl overflow-hidden ${className}`}>
    {children}
  </div>
);

const ActionButton = ({ icon: Icon, label, color }: { icon: any, label: string, color: string }) => (
  <motion.button 
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    className="flex flex-col items-center gap-3"
  >
    <div className={`w-16 h-16 rounded-2xl ${color} flex items-center justify-center text-white shadow-lg`}>
      <Icon size={28} />
    </div>
    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 text-center">{label}</span>
  </motion.button>
);

export default function PremiumUI() {
  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [balance, setBalance] = useState(48250.60);
  const [showConfirm, setShowConfirm] = useState(false);
  const [securityScore, setSecurityScore] = useState(12); // Mock score

  const riskLevel = securityScore > 70 ? "high" : securityScore > 30 ? "medium" : "low";
  const riskColor = riskLevel === "high" ? "text-red-500" : riskLevel === "medium" ? "text-amber-500" : "text-green-500";
  const riskBg = riskLevel === "high" ? "bg-red-50" : riskLevel === "medium" ? "bg-amber-50" : "bg-green-50";

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0f172a] font-sans selection:bg-indigo-500 selection:text-white">
      {/* --- Top Header --- */}
      <header className="px-6 pt-12 pb-6 flex items-center justify-between sticky top-0 z-50 bg-[#f8fafc]/80 dark:bg-[#0f172a]/80 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg">
            N
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800 dark:text-white">NexusPay</h1>
        </div>
        <div className="flex items-center gap-4">
          <motion.button whileTap={{ scale: 0.9 }} className="w-10 h-10 rounded-full bg-white dark:bg-slate-800 flex items-center justify-center shadow-sm border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
            <Bell size={20} />
          </motion.button>
          <motion.div whileTap={{ scale: 0.9 }} className="w-10 h-10 rounded-full overflow-hidden border-2 border-indigo-500 p-0.5">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="Profile" className="w-full h-full rounded-full" />
          </motion.div>
        </div>
      </header>

      <main className="px-6 pb-32">
        {/* --- Balance Dashboard --- */}
        <section className="mt-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <GlassCard className="p-8 bg-gradient-to-br from-indigo-600 to-purple-700 relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <ShieldCheck size={120} />
              </div>
              <div className="relative z-10">
                <span className="text-white/60 text-sm font-medium">Total Balance</span>
                <h2 className="text-4xl font-bold text-white mt-2 tracking-tight">
                  ₹{balance.toLocaleString('en-IN')}
                </h2>
                <div className="flex items-center gap-2 mt-6">
                  <div className="px-3 py-1 bg-white/20 rounded-full text-[10px] font-bold text-white uppercase tracking-widest flex items-center gap-1.5 backdrop-blur-md">
                    <Smartphone size={10} />
                    Secured by Biometrics
                  </div>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        </section>

        {/* --- Quick Actions --- */}
        <section className="mt-10 grid grid-cols-4 gap-4">
          <ActionButton icon={Scan} label="Scan QR" color="bg-indigo-600" />
          <ActionButton icon={Send} label="Pay" color="bg-purple-600" />
          <ActionButton icon={History} label="History" color="bg-slate-800" />
          <ActionButton icon={MoreHorizontal} label="More" color="bg-slate-400" />
        </section>

        {/* --- People Search --- */}
        <section className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">People</h3>
            <button className="text-indigo-600 dark:text-indigo-400 text-sm font-semibold">View All</button>
          </div>
          <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-hide">
            <motion.button 
              whileTap={{ scale: 0.9 }}
              className="flex flex-col items-center gap-3 flex-shrink-0"
            >
              <div className="w-16 h-16 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-700 flex items-center justify-center text-slate-400">
                <Search size={24} />
              </div>
              <span className="text-xs font-semibold text-slate-500">Search</span>
            </motion.button>
            {RECENT_PEOPLE.map((person) => (
              <motion.button 
                key={person.id}
                whileTap={{ scale: 0.9 }}
                className="flex flex-col items-center gap-3 flex-shrink-0"
                onClick={() => {
                  setSecurityScore(Math.floor(Math.random() * 100));
                  setShowConfirm(true);
                }}
              >
                <div className="w-16 h-16 rounded-full overflow-hidden shadow-md">
                  <img src={person.avatar} alt={person.name} />
                </div>
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">{person.name}</span>
              </motion.button>
            ))}
          </div>
        </section>

        {/* --- Recent Activity --- */}
        <section className="mt-10">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white">Recent Activity</h3>
            <RefreshCw size={18} className="text-slate-400" />
          </div>
          <div className="space-y-4">
            {TRANSACTIONS.map((tx) => (
              <motion.div 
                key={tx.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: tx.id * 0.1 }}
                className="p-4 bg-white dark:bg-slate-800/50 rounded-2xl flex items-center justify-between border border-slate-100 dark:border-slate-700 shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    tx.type === 'sent' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'
                  }`}>
                    {tx.type === 'sent' ? <ArrowUpRight size={22} /> : <ArrowDownLeft size={22} />}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 dark:text-white">{tx.name}</h4>
                    <span className="text-xs text-slate-400 font-medium">{tx.category} • {tx.time}</span>
                  </div>
                </div>
                <div className="text-right">
                  <strong className={`block text-lg font-bold ${
                    tx.type === 'sent' ? 'text-slate-800 dark:text-white' : 'text-green-600'
                  }`}>
                    {tx.type === 'sent' ? '-' : '+'}₹{tx.amount}
                  </strong>
                  <div className="flex items-center gap-1.5 justify-end text-[10px] text-green-600 font-bold uppercase tracking-wider">
                    <ShieldCheck size={10} />
                    Verified
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      {/* --- Confirmation Drawer --- */}
      <AnimatePresence>
        {showConfirm && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowConfirm(false)}
              className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100]"
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 rounded-t-[40px] p-8 z-[101] shadow-2xl border-t border-slate-200 dark:border-slate-800"
            >
              <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full mx-auto mb-8" />
              
              <div className="flex flex-col items-center">
                <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-indigo-500 mb-4 p-1">
                  <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Elena" alt="Recipient" className="w-full h-full rounded-full" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800 dark:text-white">Pay Elena</h3>
                <span className="text-slate-500 font-medium">elena@nexuspay</span>

                {/* Risk Meter */}
                <div className={`mt-8 w-full p-6 rounded-3xl ${riskBg} border border-opacity-20 flex flex-col items-center`}>
                  <div className="relative w-32 h-20 flex items-center justify-center overflow-hidden">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="64" cy="64" r="50" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-200 dark:text-slate-800" strokeDasharray="314.159" strokeDashoffset="157.08" />
                      <circle cx="64" cy="64" r="50" stroke="currentColor" strokeWidth="10" fill="transparent" className={riskColor} strokeDasharray="314.159" strokeDashoffset={314.159 - (securityScore / 100) * 157.08} strokeLinecap="round" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pt-8">
                      <span className={`text-3xl font-black ${riskColor}`}>{securityScore}</span>
                      <span className="text-[9px] font-black uppercase tracking-tighter text-slate-400">Risk Score</span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <ShieldCheck size={16} className={riskColor} />
                    <span className={`text-xs font-bold uppercase tracking-widest ${riskColor}`}>
                      {riskLevel === 'high' ? 'High Risk Detected' : riskLevel === 'medium' ? 'Unusual Activity' : 'Safety Verified'}
                    </span>
                  </div>
                  {riskLevel !== 'low' && (
                    <p className="mt-3 text-[11px] text-slate-500 text-center leading-relaxed font-medium">
                      {riskLevel === 'high' ? 'This recipient is not in your trust network and the amount is significantly higher than your average.' : 'Recipient is new to your network. Please verify their details.'}
                    </p>
                  )}
                </div>

                <div className="mt-10 w-full space-y-4">
                  <button 
                    className="w-full h-16 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold text-lg shadow-xl shadow-slate-900/20 flex items-center justify-center gap-3"
                    onClick={() => setShowConfirm(false)}
                  >
                    Confirm ₹450
                  </button>
                  <button 
                    className="w-full h-16 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-2xl font-bold"
                    onClick={() => setShowConfirm(false)}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* --- Bottom Navigation --- */}
      <nav className="fixed bottom-0 left-0 right-0 p-6 z-50 pointer-events-none">
        <div className="max-w-md mx-auto h-20 bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl rounded-3xl border border-white/20 dark:border-white/10 shadow-2xl flex items-center justify-around px-4 pointer-events-auto">
          <NavIcon icon={User} active={activeTab === 'home'} onClick={() => setActiveTab('home')} />
          <NavIcon icon={History} active={activeTab === 'activity'} onClick={() => setActiveTab('activity')} />
          <div className="relative -mt-16">
            <motion.button 
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className="w-16 h-16 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 text-white shadow-xl shadow-indigo-500/40 flex items-center justify-center border-4 border-[#f8fafc] dark:border-[#0f172a]"
            >
              <Scan size={28} />
            </motion.button>
          </div>
          <NavIcon icon={RefreshCw} active={false} onClick={() => {}} />
          <NavIcon icon={ChevronRight} active={false} onClick={() => {}} />
        </div>
      </nav>
    </div>
  );
}

function NavIcon({ icon: Icon, active, onClick }: { icon: any, active: boolean, onClick: () => void }) {
  return (
    <motion.button 
      onClick={onClick}
      whileTap={{ y: -4 }}
      className={`relative flex flex-col items-center p-2 rounded-xl transition-colors ${
        active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400 dark:text-slate-500'
      }`}
    >
      <Icon size={24} />
      {active && (
        <motion.div 
          layoutId="activeTab"
          className="absolute -bottom-1 w-1 h-1 bg-indigo-600 dark:bg-indigo-400 rounded-full"
        />
      )}
    </motion.button>
  );
}
