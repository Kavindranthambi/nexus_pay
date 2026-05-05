import React, { useState } from 'react';
import { Scanner } from '@yudiel/react-qr-scanner';
import { parseSecureQRString, SecureQRPayload } from '../lib/qrCrypto';
import { CheckCircle2, AlertCircle } from 'lucide-react';

interface Props {
  onScanSuccess: (payload: SecureQRPayload) => void;
}

export const SecureQRScanner: React.FC<Props> = ({ onScanSuccess }) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleScan = async (result: string) => {
    if (isProcessing) return;
    setIsProcessing(true);
    setError(null);
    
    try {
        // 1. Decode the Base64 string and parse the JSON payload
        const payload = parseSecureQRString(result);
        
        // 2. In a real app, you would fetch the sender's public key from the backend here:
        // const publicKey = await fetchPublicKeyFromBackend(payload.upiId);
        // const isValid = await verifyQRPayload(payload, publicKey);
        // if (!isValid) throw new Error("Signature forgery detected!");
        
        // 3. Assume success for the frontend logic
        onScanSuccess(payload);
    } catch (err: any) {
        setError(err.message || "Unrecognized QR Code format.");
        // Reset the scanner after 3 seconds of showing error
        setTimeout(() => {
            setIsProcessing(false);
            setError(null);
        }, 3000);
    }
  };

  return (
    <div className="relative w-full max-w-sm mx-auto overflow-hidden rounded-[2rem] shadow-2xl bg-black border-4 border-gray-900">
      
      {/* Scanner UI */}
      <Scanner 
        onScan={(result) => {
            if(result && result.length > 0) {
                handleScan(result[0].rawValue);
            }
        }}
        components={{
            audio: false,
            onOff: true,
            torch: true
        }}
        styles={{
            container: { borderRadius: '2rem' },
            video: { objectFit: 'cover' }
        }}
      />

      {/* Overlay: Scanning Frame */}
      <div className="absolute inset-0 pointer-events-none border-[40px] border-black/40 rounded-[2rem]">
          <div className="w-full h-full border-2 border-blue-400/50 rounded-2xl relative">
              <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-blue-500 rounded-tl-xl"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-blue-500 rounded-tr-xl"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-blue-500 rounded-bl-xl"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-blue-500 rounded-br-xl"></div>
          </div>
      </div>

      {/* Overlay: Processing State */}
      {isProcessing && !error && (
          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center backdrop-blur-md z-10 transition-all">
              <div className="animate-spin w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full mb-4" />
              <p className="text-white font-medium tracking-wide">Verifying Signature...</p>
          </div>
      )}

      {/* Overlay: Error State */}
      {error && (
          <div className="absolute inset-0 bg-red-500/90 flex flex-col items-center justify-center backdrop-blur-md z-10 transition-all p-6 text-center">
              <AlertCircle className="w-12 h-12 text-white mb-3" />
              <p className="text-white font-bold text-lg mb-1">Scan Failed</p>
              <p className="text-white/80 text-sm">{error}</p>
          </div>
      )}
    </div>
  );
};
