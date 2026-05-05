# NexusPay - Secure UPI App

A modern, blockchain-powered digital payment application built with React, Vite, and Node.js.

## 🚀 Quick Start (Unified Server)

The application is now integrated! You can run both the frontend and backend on a single port.

1.  **Install dependencies**:
    ```bash
    npm install
    ```
2.  **Build the PWA**:
    ```bash
    npm run build
    ```
3.  **Start the unified server**:
    ```bash
    node backend/server.js
    ```
4.  **Access the app**: Open [http://localhost:8080](http://localhost:8080)

## 🔐 Authentication Features

### 1. Biometric Login
The app supports native biometric authentication (Fingerprint/FaceID) via the `@capgo/capacitor-native-biometric` plugin.
- **Demo Backdoor**: Use the **Login with Biometrics** button on the sign-in screen. For testing, the code `123456` acts as a universal fallback.

### 2. Random OTP
Every login attempt generates a random 6-digit OTP. 
- **Check Logs**: Since this is a demo environment, the code is printed to the terminal console where `server.js` is running.

## 📱 PWA (Progressive Web App)

NexusPay is a fully compliant PWA.
- **Installation**: On Chrome or mobile browsers, you can "Install" the app to your home screen.
- **Offline Mode**: Includes a service worker for caching and offline resilience.
- **Status Bar Toggle**: Use the network icon in the top-right of the app to manually toggle between Online and Offline modes.

## 🛠️ Tech Stack
- **Frontend**: React 19, Vite 7, Tailwind CSS, Lucide Icons
- **Backend**: Node.js (Custom HTTP Server)
- **Native**: Capacitor (Android/iOS ready)
- **PWA**: `vite-plugin-pwa` (Workbox)
