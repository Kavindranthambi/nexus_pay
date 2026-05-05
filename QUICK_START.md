# 🚀 Quick Start: Building & Testing NexusPay APK

## What You Have

Your app is now fully configured with:
- ✅ **Blockchain Technology** - For offline transactions
- ✅ **ML Fraud Detection** - Real-time anomaly detection  
- ✅ **Online/Offline Toggle** - Signal status in top-right corner
- ✅ **Capacitor Framework** - For Android APK building
- ✅ **React + Vite** - Fast, modern web stack

---

## 🎯 How It Works

### When ONLINE (Signal: ✓ Green)
- Standard UPI payment mechanism
- Real-time transaction processing
- Server-side validation
- Immediate confirmation

### When OFFLINE (Signal: ✗ Red)
- **Blockchain Mode** auto-activates
- Transactions stored in encrypted SQLite ledger
- Local blockchain proof generated
- Queued for sync when online
- ML fraud detection still active

---

## 📱 Quick Build Steps

### Step 1: Install Prerequisites (One-time)

**Windows:**
```powershell
# Install Android Studio from: https://developer.android.com/studio
# Install Java: choco install openjdk11 (or download from java.oracle.com)
# Set ANDROID_HOME in Environment Variables
```

### Step 2: Build the APK

**Option A: Automatic Script (Easiest)**
```powershell
cd c:\Users\HP\Downloads\build-secure-upi-app
.\build-apk.bat
```

**Option B: Manual Commands**
```powershell
npm run build
npx cap sync android
cd android
gradlew assembleDebug
```

**Output:** `android\app\build\outputs\apk\debug\app-debug.apk`

### Step 3: Transfer to Phone

1. Connect phone to PC via USB
2. Enable USB Debugging on phone
3. Copy APK to phone or use ADB:
   ```powershell
   adb install android\app\build\outputs\apk\debug\app-debug.apk
   ```

### Step 4: Install on Phone

1. Open Files app → Find APK
2. Tap to install
3. Grant permissions
4. Launch "NexusPay" app

---

## 🧪 Testing Scenarios

### Test 1: Online UPI Transfer
1. Ensure WiFi is ON
2. Signal shows "ONLINE" (top-right)
3. Tap "Send Money"
4. Note: "Online UPI" button active
5. Enter amount and send
6. Watch transaction sync in real-time

### Test 2: Offline Blockchain Transfer
1. Turn OFF WiFi
2. Signal shows "OFFLINE" (top-right)
3. Tap "Send Money"
4. Note: "Blockchain Mode" auto-active, "Online UPI" disabled
5. Enter amount and send
6. Transaction queued in local ledger
7. Go to "Offline" module to see queue
8. Turn ON WiFi
9. Tap "Sync Offline Queue"
10. Watch transactions broadcast to blockchain

### Test 3: Viewing Ledger
1. Go to "Offline" module
2. See all queued transactions
3. Each shows:
   - Recipient name
   - Amount
   - Queue time
   - Risk level
   - Blockchain method

---

## 🌐 Hosting the APK Online

### Option 1: GitHub (Recommended - Free)

```bash
# Initialize git
git init
git add .
git commit -m "Initial NexusPay app"

# Create GitHub repo and push
git remote add origin https://github.com/yourusername/nexuspay.git
git push -u origin main

# Create release
# Go to https://github.com/yourusername/nexuspay/releases
# Upload android/app/build/outputs/apk/debug/app-debug.apk
# Share release link
```

Share: `https://github.com/yourusername/nexuspay/releases/download/v1.0/app-debug.apk`

### Option 2: Google Drive

1. Upload APK to Google Drive
2. Right-click → Share → Get Link
3. Share the link with testers

### Option 3: Firebase

```bash
npm install -g firebase-tools
firebase login
firebase appdistribution:distribute android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 📊 App Architecture

```
NexusPay App
├── Frontend (React + Vite)
│   ├── Online Mode (Standard UPI)
│   └── Offline Mode (Blockchain)
├── Backend Server (Node.js)
│   ├── Authentication
│   ├── Payment Processing
│   └── API Endpoints
├── Blockchain Layer
│   ├── Local SQLite Ledger
│   ├── Smart Contracts
│   └── Transaction Proof
└── ML Fraud Detection
    ├── LSTM Model
    ├── Anomaly Detection
    └── Risk Scoring
```

---

## 🔑 Key Features to Test

- [ ] **Signal Toggle** - Click top-right corner to go online/offline
- [ ] **Online UPI** - Disabled when offline, enabled when online
- [ ] **Blockchain Mode** - Auto-active when offline
- [ ] **Send Money** - Works in both modes
- [ ] **Scan QR** - Generate and scan merchant codes
- [ ] **Offline Queue** - View all pending offline transactions
- [ ] **Sync** - Manual sync button to broadcast blockchain transactions
- [ ] **History** - Filter transactions by online/offline/pending
- [ ] **Profile** - Biometric, PIN, and 2FA settings
- [ ] **Fraud Alerts** - ML-based security alerts shown

---

## 🐛 Common Issues & Fixes

| Problem | Solution |
|---------|----------|
| Gradle not found | Install Android Studio or add SDK to PATH |
| Java not found | Install OpenJDK 11+ |
| APK won't install | Phone must allow "Unknown Sources" in Settings |
| App won't start | Backend might not be running. Try `npm run dev` |
| Offline doesn't work | Check that WiFi/Mobile is actually disabled |
| Blockchain sync fails | Ensure backend API is accessible |

---

## 📞 Support Resources

- **Capacitor Docs:** https://capacitorjs.com/docs
- **Android Development:** https://developer.android.com/docs
- **React Documentation:** https://react.dev
- **Vite Guide:** https://vitejs.dev

---

## 📝 File Locations

```
Project Root:
├── src/
│   ├── LiveApp.tsx          ← Main app with online/offline logic
│   ├── services.ts          ← Blockchain & fraud detection
│   └── types.ts             ← TypeScript interfaces
├── android/                 ← Android Capacitor project
│   ├── app/src/main/assets/public/  ← Built web assets
│   └── build/outputs/apk/   ← Generated APK files
├── dist/                    ← Built web app
├── capacitor.config.ts      ← Capacitor configuration
├── APK_BUILD_GUIDE.md       ← Detailed build guide
└── build-apk.bat            ← Automated build script
```

---

## ✨ What's Next?

1. ✅ Build debug APK
2. ✅ Test on Android phone
3. ✅ Verify online/offline switching
4. ✅ Test blockchain transactions
5. ✅ Create release APK with signing
6. ✅ Host APK online
7. ✅ Share with beta testers

---

**Version:** 1.0  
**Platform:** Android 12+  
**Status:** Ready for Testing  
**Features:** Blockchain + ML Fraud Detection + Offline UPI

Happy testing! 🚀
