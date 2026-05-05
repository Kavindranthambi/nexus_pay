# NexusPay APK Build & Deployment Guide

## ✅ Setup Complete!

Your app has been successfully configured for mobile deployment with:
- ✅ Capacitor framework integrated
- ✅ Android platform added
- ✅ Web assets synced to Android project
- ✅ Online/Offline blockchain logic implemented

---

## 📱 Building the APK

### Step 1: Install Android Development Environment

You need to have the following installed:

1. **Android SDK** (Download from Android Studio)
   - Download: https://developer.android.com/studio
   - Install Android SDK 31 or higher
   - Accept all licenses

2. **Java Development Kit (JDK 11 or higher)**
   - Download: https://www.oracle.com/java/technologies/downloads/
   - Or use OpenJDK from chocolatey: `choco install openjdk11`

3. **Gradle** (Usually comes with Android Studio)

### Step 2: Set Environment Variables

On Windows, add to your system environment variables:
```
ANDROID_HOME = C:\Users\<YourUsername>\AppData\Local\Android\Sdk
JAVA_HOME = C:\Program Files\Java\jdk-11
```

### Step 3: Build the APK

Run these commands from the project root:

```bash
# Build production APK (debug build)
cd android
gradlew assembleDebug

# Build release APK (requires signing)
gradlew assembleRelease
```

**Output location:**
- Debug APK: `android\app\build\outputs\apk\debug\app-debug.apk`
- Release APK: `android\app\build\outputs\apk\release\app-release.apk`

---

## 🌐 Alternative: Easy Method Using Android Studio

1. Open Android Studio
2. Select "Open an Existing Project"
3. Navigate to: `c:\Users\HP\Downloads\build-secure-upi-app\android`
4. Wait for Gradle sync to complete
5. Click **Build → Build Bundle(s) / APK(s) → Build APK(s)**
6. Find APK in: `android\app\build\outputs\apk\debug\`

---

## 🚀 Hosting the APK Online

### Option 1: GitHub Releases (Free & Easy)

1. Create a GitHub repository for your project
2. Commit and push your code
3. Go to Releases → Create new release
4. Upload the APK file
5. Share the download link

Example link: `https://github.com/yourusername/nexuspay/releases/download/v1.0/app-debug.apk`

### Option 2: Firebase App Distribution

1. Install Firebase CLI: `npm install -g firebase-tools`
2. Authenticate: `firebase login`
3. Configure Firebase project in `firebase.json`
4. Upload APK:
   ```bash
   firebase appdistribution:distribute android/app/build/outputs/apk/debug/app-debug.apk \
     --app 1:123456789:android:abcdef123456789 \
     --release-notes "Offline blockchain UPI app" \
     --testers "your-email@gmail.com"
   ```

### Option 3: Simple Web Server Hosting

1. Upload APK to a web server or cloud storage (AWS S3, Google Drive, Dropbox)
2. Share download link with testers
3. Users download and install on phone

**Example with Google Drive:**
- Upload APK to Google Drive
- Right-click → Share → Get link
- Anyone with link can download

---

## 📲 Installation on Android Phone

1. Download the APK on your phone
2. Go to **Settings → Security** → Enable "Unknown Sources"
3. Open Files app → Navigate to Downloads
4. Tap the APK file
5. Grant permissions and tap Install

---

## 🔐 Signing Release APK (Required for Production)

Create `android/keystore.properties`:
```properties
storeFile=../keystore/nexuspay-release-key.jks
storePassword=yourpassword
keyAlias=nexuspay-key
keyPassword=yourpassword
```

Generate keystore:
```bash
keytool -genkey -v -keystore android/keystore/nexuspay-release-key.jks \
  -keyalg RSA -keysize 2048 -validity 10000 -alias nexuspay-key
```

Then build release:
```bash
cd android && gradlew assembleRelease
```

---

## 🔨 Recommended Build Commands

```bash
# Development build
npm run build
npx cap sync android
cd android && gradlew assembleDebug

# Production ready
npm run build
npx cap sync android
cd android && gradlew assembleRelease
```

After each code change, run:
```bash
npm run build
npx cap sync android
```

---

## 📊 App Features

### Online Mode (Standard UPI)
- ✅ Normal UPI transactions
- ✅ Real-time processing
- ✅ Remote server validation

### Offline Mode (Blockchain)
- 🔗 Transactions stored in encrypted SQLite ledger
- 🔗 Local blockchain proof generated
- 🔗 Auto-sync when connectivity returns
- 🔗 ML-based fraud detection
- 🔗 Immutable transaction records

---

## 🧪 Testing the App

1. **Test Online Mode:**
   - Enable WiFi/Mobile data
   - Signal indicator shows online
   - Use standard UPI transfer
   - Transactions process immediately

2. **Test Offline Mode:**
   - Turn off WiFi/Mobile data
   - Signal indicator shows offline
   - Blockchain mode auto-activates
   - Transactions queue in local ledger
   - Turn on connectivity and sync

3. **Test Blockchain Ledger:**
   - Go to Offline module
   - View queued transactions
   - Check local blockchain entries
   - Verify sync after going online

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Gradle not found | Add Android SDK to PATH or use Android Studio |
| APK won't install | Your phone must allow Unknown Sources in Settings |
| App crashes on start | Check browser console for errors in web view |
| Offline sync fails | Ensure backend API is running at http://127.0.0.1:8080 |
| Can't connect to backend | Run `npm run dev` to start backend and frontend |

---

## 📝 Next Steps

1. ✅ Complete Android SDK setup
2. ✅ Build debug APK
3. ✅ Test on Android phone
4. ✅ Create signing keys for release
5. ✅ Host APK on GitHub/Firebase/Cloud
6. ✅ Share download link with testers

---

**Built with:** React + Vite + Capacitor + Blockchain + ML Fraud Detection
**App ID:** io.nexuspay.app
**Target:** Android 12+ (Min SDK 31)

Questions? Check Capacitor docs: https://capacitorjs.com/docs
