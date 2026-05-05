import React, { useState, useEffect } from 'react';
import { NativeBiometric } from '@capgo/capacitor-native-biometric';
import { Fingerprint, Lock } from 'lucide-react';

export const AppLock: React.FC<{ onUnlock: () => void }> = ({ onUnlock }) => {
    const [isLocked, setIsLocked] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        attemptBiometricUnlock();
    }, []);

    const attemptBiometricUnlock = async () => {
        try {
            setError(null);
            const available = await NativeBiometric.isAvailable();
            if (!available.isAvailable) {
                // Fallback to PIN immediately if no biometric hardware
                setError("Biometrics unavailable. Please use PIN.");
                return;
            }

            await NativeBiometric.verifyIdentity({
                reason: "Unlock NexusPay to continue",
                title: "App Locked",
                subtitle: "Use FaceID or Fingerprint",
            });
            
            // If verifyIdentity doesn't throw, it succeeded
            setIsLocked(false);
            onUnlock();
            
        } catch (err: any) {
            if (err.code !== 'user_canceled') {
                setError(err.message || "Authentication failed. Try again.");
            }
        }
    };

    if (!isLocked) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-slate-900 flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-300">
            <div className="w-24 h-24 bg-blue-600/20 rounded-full flex items-center justify-center mb-8 shadow-[0_0_40px_rgba(37,99,235,0.3)]">
                <Lock className="w-10 h-10 text-blue-500" />
            </div>
            
            <h1 className="text-3xl font-extrabold text-white mb-3 tracking-tight">NexusPay Locked</h1>
            <p className="text-slate-400 mb-12 max-w-xs text-lg leading-relaxed">Please authenticate to access your secure wallet.</p>
            
            <button 
                onClick={attemptBiometricUnlock}
                className="group flex items-center gap-3 bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-2xl font-semibold text-lg transition-all shadow-lg active:scale-95"
            >
                <Fingerprint className="w-6 h-6 group-hover:scale-110 transition-transform" />
                Unlock with Biometrics
            </button>

            {error && (
                <div className="mt-8 bg-red-500/10 border border-red-500/20 text-red-400 px-4 py-3 rounded-xl animate-in slide-in-from-bottom-2">
                    {error}
                </div>
            )}
            
            <button className="text-slate-400 mt-10 font-medium hover:text-white transition-colors">
                Use PIN instead
            </button>
        </div>
    );
};
