# Attendance App (Web + PWA + Capacitor) - Ready to build APK

This project is a web-first Attendance App built with HTML, CSS, JS and localForage.
It is ready to be wrapped into a native Android APK using Capacitor and the Capacitor Community Biometrics plugin.

## What this ZIP includes
- index.html, styles.css, app.js (fully functional)
- manifest.json, service-worker.js (PWA)
- icons (192/512) in /icons
- capacitor.config.json and package.json

## How to build the APK (exact commands)

1. Install Node & npm, Java JDK 11+, Android Studio.

2. Install dependencies and Capacitor CLI inside the project root:
   ```
   npm install
   npm install @capacitor/core @capacitor/cli --save
   ```

3. Initialize Capacitor (if you didn't before):
   ```
   npx cap init com.yourdomain.attendanceapp "AttendanceApp" --web-dir=./
   ```

4. Add Android platform:
   ```
   npx cap add android
   ```

5. Install Capacitor biometrics plugin:
   ```
   npm install @capacitor-community/biometrics --save
   ```

6. Copy web assets and sync plugins:
   ```
   npx cap copy android
   npx cap sync android
   ```

7. Open Android Studio:
   ```
   npx cap open android
   ```

8. In Android Studio: let Gradle sync, then Run the app on a device.
   - For release build: Build -> Generate Signed Bundle / APK -> follow wizard.

## Notes
- Biometric: the web uses a fallback confirm prompt. Native biometric works when wrapped with the Capacitor biometrics plugin (installed above) and run on a device with biometrics enrolled.
- CSV export will download to device (visible in Downloads).
- For file writes or photos, implement native plugins or use Capacitor File APIs.

If you want, I can also:
- generate a signed APK for you (requires keystore from you) OR
- guide you step-by-step while you run the commands.
