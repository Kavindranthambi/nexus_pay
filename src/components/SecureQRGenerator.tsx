import React, { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { generateSecureQRString } from '../lib/qrCrypto';

interface Props {
  upiId: string;
  name: string;
  amount?: number;
}

export const SecureQRGenerator: React.FC<Props> = ({ upiId, name, amount }) => {
  const [qrValue, setQrValue] = useState<string>('');

  useEffect(() => {
    // Generate initial secure signed QR
    generateSecureQRString(upiId, name, amount).then(setQrValue);
    
    // Automatically refresh QR every 4.5 minutes 
    // (since our crypto verification blocks signatures older than 5 mins)
    const interval = setInterval(() => {
        generateSecureQRString(upiId, name, amount).then(setQrValue);
    }, 4.5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, [upiId, name, amount]);

  if (!qrValue) {
      return (
          <div className="flex items-center justify-center w-64 h-64 bg-gray-100 animate-pulse rounded-2xl shadow-inner border border-gray-200">
              <span className="text-gray-400 font-medium">Securing QR...</span>
          </div>
      );
  }

  return (
    <div className="flex flex-col items-center bg-white p-6 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] border border-gray-100 transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.16)]">
      <div className="bg-white p-4 rounded-2xl border-2 border-blue-50">
        <QRCodeSVG 
            value={qrValue} 
            size={220}
            level="H" // High error correction for fast scanning
            includeMargin={false}
            imageSettings={{
            src: "/icon.png", // App logo in center
            x: undefined,
            y: undefined,
            height: 48,
            width: 48,
            excavate: true,
            }}
        />
      </div>
      <div className="mt-5 text-center">
        <p className="text-lg font-bold text-gray-900 tracking-tight">{name}</p>
        <p className="text-sm font-medium text-gray-500 mt-1">{upiId}</p>
      </div>
    </div>
  );
};
