<<<<<<< HEAD
# Welcome to your Rork app

## Project info

This is a native cross-platform mobile app created with [Rork](https://rork.com)

**Platform**: Native iOS & Android app, exportable to web
**Framework**: Expo Router + React Native

## How can I edit this code?

There are several ways of editing your native mobile application.

### **Use Rork**

Simply visit [rork.com](https://rork.com) and prompt to build your app with AI.

Changes made via Rork will be committed automatically to this GitHub repo.

Whenever you make a change in your local code editor and push it to GitHub, it will be also reflected in Rork.

### **Use your preferred code editor**

If you want to work locally using your own code editor, you can clone this repo and push changes. Pushed changes will also be reflected in Rork.

If you are new to coding and unsure which editor to use, we recommend Cursor. If you're familiar with terminals, try Claude Code.

The only requirement is having Node.js & Bun installed - [install Node.js with nvm](https://github.com/nvm-sh/nvm) and [install Bun](https://bun.sh/docs/installation)

Follow these steps:

```bash
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
bun i

# Step 4: Start the instant web preview of your Rork app in your browser, with auto-reloading of your changes
bun run start-web

# Step 5: Start iOS preview
# Option A (recommended):
bun run start  # then press "i" in the terminal to open iOS Simulator
# Option B (if supported by your environment):
bun run start -- --ios
```

### **Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

## What technologies are used for this project?

This project is built with the most popular native mobile cross-platform technical stack:

- **React Native** - Cross-platform native mobile development framework created by Meta and used for Instagram, Airbnb, and lots of top apps in the App Store
- **Expo** - Extension of React Native + platform used by Discord, Shopify, Coinbase, Telsa, Starlink, Eightsleep, and more
- **Expo Router** - File-based routing system for React Native with support for web, server functions and SSR
- **TypeScript** - Type-safe JavaScript
- **React Query** - Server state management
- **Lucide React Native** - Beautiful icons

## How can I test my app?

### **On your phone (Recommended)**

1. **iOS**: Download the [Rork app from the App Store](https://apps.apple.com/app/rork) or [Expo Go](https://apps.apple.com/app/expo-go/id982107779)
2. **Android**: Download the [Expo Go app from Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)
3. Run `bun run start` and scan the QR code from your development server

### **In your browser**

Run `bun start-web` to test in a web browser. Note: The browser preview is great for quick testing, but some native features may not be availab

### **iOS Simulator / Android Emulator**

You can test Rork apps in Expo Go or Rork iOS app. You don't need XCode or Android Studio for most features.

**When do you need Custom Development Builds?**

- Native authentication (Face ID, Touch ID, Apple Sign In)
- In-app purchases and subscriptions
- Push notifications
- Custom native modules

Learn more: [Expo Custom Development Builds Guide](https://docs.expo.dev/develop/development-builds/introduction/)

If you have XCode (iOS) or Android Studio installed:

```le.bash
# iOS Simulator
bun run start -- --ios

# Android Emulator
bun run start -- --android
```

## How can I deploy this project?

### **Publish to App Store (iOS)**

1. **Install EAS CLI**:

   ```bash
   bun i -g @expo/eas-cli
   ```

2. **Configure your project**:

   ```bash
   eas build:configure
   ```

3. **Build for iOS**:

   ```bash
   eas build --platform ios
   ```

4. **Submit to App Store**:
   ```bash
   eas submit --platform ios
   ```

For detailed instructions, visit [Expo's App Store deployment guide](https://docs.expo.dev/submit/ios/).

### **Publish to Google Play (Android)**

1. **Build for Android**:

   ```bash
   eas build --platform android
   ```

2. **Submit to Google Play**:
   ```bash
   eas submit --platform android
   ```

For detailed instructions, visit [Expo's Google Play deployment guide](https://docs.expo.dev/submit/android/).

### **Publish as a Website**

Your React Native app can also run on the web:

1. **Build for web**:

   ```bash
   eas build --platform web
   ```

2. **Deploy with EAS Hosting**:
   ```bash
   eas hosting:configure
   eas hosting:deploy
   ```

Alternative web deployment options:

- **Vercel**: Deploy directly from your GitHub repository
- **Netlify**: Connect your GitHub repo to Netlify for automatic deployments

## App Features

This template includes:

- **Cross-platform compatibility** - Works on iOS, Android, and Web
- **File-based routing** with Expo Router
- **Tab navigation** with customizable tabs
- **Modal screens** for overlays and dialogs
- **TypeScript support** for better development experience
- **Async storage** for local data persistence
- **Vector icons** with Lucide React Native
=======
# Authentication App

A complete Next.js authentication system with phone number OTP verification, user registration, password management, and biometric security options.

## Features

- **Phone Number Authentication**: Sign in with country code and phone number
- **OTP Verification**: SMS-based one-time password (mock for development)
- **User Registration**: Comprehensive sign-up with personal details (name, DOB, passport, email)
- **Password & Biometric Security**: Support for passwords, Face ID, Touch ID, and PIN codes
- **Forgot Password**: Secure password reset with identity verification
- **Mock Database**: In-memory database for testing (easily replaceable with PostgreSQL)
- **REST API**: Complete backend API routes
- **Mobile-Responsive**: Beautiful UI that works on all devices

## Quick Start

### Prerequisites

- **Node.js 18+** installed ([Download here](https://nodejs.org/))
- **Visual Studio Code** ([Download here](https://code.visualstudio.com/))
- A web browser (Chrome, Firefox, Safari, or Edge)

### Setup in Visual Studio Code

1. **Download and Extract the Code**
   - Click the three dots (⋮) in the top right of v0
   - Select "Download ZIP"
   - Extract the ZIP file to a folder on your computer

2. **Open in VS Code**
   - Open Visual Studio Code
   - Go to `File` → `Open Folder`
   - Select the extracted folder

3. **Open Terminal in VS Code**
   - Press `` Ctrl + ` `` (backtick) or go to `View` → `Terminal`

4. **Install Dependencies**
   ```bash
   npm install
   ```
   Wait for all packages to download (may take 2-3 minutes)

5. **Run the Development Server**
   ```bash
   npm run dev
   ```

6. **Open in Browser**
   - The terminal will show: `Local: http://localhost:3000`
   - Hold `Ctrl` (or `Cmd` on Mac) and click the link
   - Or manually open your browser and go to `http://localhost:3000`

7. **Test the App**
   - Enter any phone number (e.g., `8459748495`)
   - Click "Send OTP"
   - The 6-digit OTP will appear on screen (e.g., `123456`)
   - Enter the OTP and continue through the registration flow

## Authentication Flow

### For New Users (Sign Up)
1. **Enter Phone Number** → Click "Send OTP"
2. **Verify OTP** → System detects new user
3. **Fill Registration Form**:
   - Country Code & Phone Number
   - First Name, Middle Name (optional), Last Name
   - Date of Birth (use date picker)
   - Email (optional)
   - Passport Number
4. **Verify OTP Again** → Account created
5. **Create Password & Choose Security**:
   - Set password
   - Enable Face Auth (on/off)
   - Enable Fingerprint (on/off)
   - Enable PIN Code (on/off) - if enabled, enter 4-6 digit PIN
6. **Welcome Page** → Shows "Welcome to the App, [Your Name]"

### For Existing Users (Sign In)
1. **Enter Phone Number** → Click "Send OTP"
2. **Verify OTP** → System detects existing user
3. **Enter Password** → Sign in
4. **Welcome Page** → Shows "Welcome to the App, [Your Name]"

### Forgot Password
1. Click "Forgot Password?" on sign-in screen
2. **Verify Identity**:
   - Enter Country Code & Phone Number
   - Enter Date of Birth
   - Enter Passport Number
3. **Create New Password** → Confirm password
4. **Redirect to Sign In** → Use new password to sign in

## Database Configuration

### Current Setup: Mock Database (In-Memory)

The app currently uses an **in-memory mock database** that works perfectly for testing and development in v0. All data is stored temporarily and resets when you restart the app.

**Features:**
- No setup required
- Works immediately in v0
- Logs all operations to console
- Perfect for testing

### Switching to PostgreSQL (Production)

When you're ready to use a real database:

1. **Install PostgreSQL** or use a hosted service:
   - [Neon](https://neon.tech) - Free serverless PostgreSQL
   - [Supabase](https://supabase.com) - Free PostgreSQL with extras
   - [Railway](https://railway.app) - Easy PostgreSQL hosting

2. **Create Database**:
   Run the SQL script `scripts/01-create-tables.sql` on your PostgreSQL database

3. **Replace Mock Database**:
   - Update `lib/auth-helpers.server.ts` to use the real database module
   - Set environment variables (see below)

4. **Environment Variables**:
   Create `.env.local` file:
   ```env
   DB_HOST=your_database_host
   DB_PORT=5432
   DB_NAME=authapp
   DB_USER=your_database_user
   DB_PASSWORD=your_database_password
   ```

## API Routes

All authentication endpoints are located in `app/api/auth/`:

| Endpoint | Method | Description | Request Body |
|----------|--------|-------------|--------------|
| `/api/auth/send-otp` | POST | Send OTP to phone | `{ phoneNumber, countryCode }` |
| `/api/auth/verify-otp` | POST | Verify OTP code | `{ phoneNumber, countryCode, otp }` |
| `/api/auth/signup` | POST | Create new account | `{ userData, phoneNumber, countryCode, otp }` |
| `/api/auth/signin` | POST | Sign in with password | `{ phoneNumber, countryCode, password }` |
| `/api/auth/create-password` | POST | Set password & biometric | `{ userId, password, faceAuth, fingerprint, pinCode }` |
| `/api/auth/forgot-password` | POST | Reset password | `{ phoneNumber, countryCode, dob, passportNumber, newPassword }` |
>>>>>>> 987870c8d1c30e8509a7f67964ec74d0bcd8cb0d

## Project Structure

```
<<<<<<< HEAD
├── app/                    # App screens (Expo Router)
│   ├── (tabs)/            # Tab navigation screens
│   │   ├── _layout.tsx    # Tab layout configuration
│   │   └── index.tsx      # Home tab screen
│   ├── _layout.tsx        # Root layout
│   ├── modal.tsx          # Modal screen example
│   └── +not-found.tsx     # 404 screen
├── assets/                # Static assets
│   └── images/           # App icons and images
├── constants/            # App constants and configuration
├── app.json             # Expo configuration
├── package.json         # Dependencies and scripts
└── tsconfig.json        # TypeScript configuration
```

## Custom Development Builds

For advanced native features, you'll need to create a Custom Development Build instead of using Expo Go.

### **When do you need a Custom Development Build?**

- **Native Authentication**: Face ID, Touch ID, Apple Sign In, Google Sign In
- **In-App Purchases**: App Store and Google Play subscriptions
- **Advanced Native Features**: Third-party SDKs, platform-specifc features (e.g. Widgets on iOS)
- **Background Processing**: Background tasks, location tracking

### **Creating a Custom Development Build**

```bash
# Install EAS CLI
bun i -g @expo/eas-cli

# Configure your project for development builds
eas build:configure

# Create a development build for your device
eas build --profile development --platform ios
eas build --profile development --platform android

# Install the development build on your device and start developing
bun start --dev-client
```

**Learn more:**

- [Development Builds Introduction](https://docs.expo.dev/develop/development-builds/introduction/)
- [Creating Development Builds](https://docs.expo.dev/develop/development-builds/create-a-build/)
- [Installing Development Builds](https://docs.expo.dev/develop/development-builds/installation/)

## Advanced Features

### **Add a Database**

Integrate with backend services:

- **Supabase** - PostgreSQL database with real-time features
- **Firebase** - Google's mobile development platform
- **Custom API** - Connect to your own backend

### **Add Authentication**

Implement user authentication:

**Basic Authentication (works in Expo Go):**

- **Expo AuthSession** - OAuth providers (Google, Facebook, Apple) - [Guide](https://docs.expo.dev/guides/authentication/)
- **Supabase Auth** - Email/password and social login - [Integration Guide](https://supabase.com/docs/guides/getting-started/tutorials/with-expo-react-native)
- **Firebase Auth** - Comprehensive authentication solution - [Setup Guide](https://docs.expo.dev/guides/using-firebase/)

**Native Authentication (requires Custom Development Build):**

- **Apple Sign In** - Native Apple authentication - [Implementation Guide](https://docs.expo.dev/versions/latest/sdk/apple-authentication/)
- **Google Sign In** - Native Google authentication - [Setup Guide](https://docs.expo.dev/guides/google-authentication/)

### **Add Push Notifications**

Send notifications to your users:

- **Expo Notifications** - Cross-platform push notifications
- **Firebase Cloud Messaging** - Advanced notification features

### **Add Payments**

Monetize your app:

**Web & Credit Card Payments (works in Expo Go):**

- **Stripe** - Credit card payments and subscriptions - [Expo + Stripe Guide](https://docs.expo.dev/guides/using-stripe/)
- **PayPal** - PayPal payments integration - [Setup Guide](https://developer.paypal.com/docs/checkout/mobile/react-native/)

**Native In-App Purchases (requires Custom Development Build):**

- **RevenueCat** - Cross-platform in-app purchases and subscriptions - [Expo Integration Guide](https://www.revenuecat.com/docs/expo)
- **Expo In-App Purchases** - Direct App Store/Google Play integration - [Implementation Guide](https://docs.expo.dev/versions/latest/sdk/in-app-purchases/)

**Paywall Optimization:**

- **Superwall** - Paywall A/B testing and optimization - [React Native SDK](https://docs.superwall.com/docs/react-native)
- **Adapty** - Mobile subscription analytics and paywalls - [Expo Integration](https://docs.adapty.io/docs/expo)

## I want to use a custom domain - is that possible?

For web deployments, you can use custom domains with:

- **EAS Hosting** - Custom domains available on paid plans
- **Netlify** - Free custom domain support
- **Vercel** - Custom domains with automatic SSL

For mobile apps, you'll configure your app's deep linking scheme in `app.json`.

## Troubleshooting

### **App not loading on device?**

1. Make sure your phone and computer are on the same WiFi network
2. Try using tunnel mode: `bun start -- --tunnel`
3. Check if your firewall is blocking the connection

### **Build failing?**

1. Clear your cache: `bunx expo start --clear`
2. Delete `node_modules` and reinstall: `rm -rf node_modules && bun install`
3. Check [Expo's troubleshooting guide](https://docs.expo.dev/troubleshooting/build-errors/)

### **Need help with native features?**

- Check [Expo's documentation](https://docs.expo.dev/) for native APIs
- Browse [React Native's documentation](https://reactnative.dev/docs/getting-started) for core components
- Visit [Rork's FAQ](https://rork.com/faq) for platform-specific questions

## About Rork

Rork builds fully native mobile apps using React Native and Expo - the same technology stack used by Discord, Shopify, Coinbase, Instagram, and nearly 30% of the top 100 apps on the App Store.

Your Rork app is production-ready and can be published to both the App Store and Google Play Store. You can also export your app to run on the web, making it truly cross-platform.
=======
authapp/
├── app/
│   ├── api/auth/              # Authentication API routes
│   │   ├── send-otp/          # Send OTP endpoint
│   │   ├── verify-otp/        # Verify OTP endpoint
│   │   ├── signup/            # User registration endpoint
│   │   ├── signin/            # Sign in endpoint
│   │   ├── create-password/   # Password creation endpoint
│   │   └── forgot-password/   # Password reset endpoint
│   ├── signin/                # Sign in page
│   ├── otp-verify/            # OTP verification page
│   ├── signup/                # Registration form page
│   ├── create-password/       # Password setup page
│   ├── signin-password/       # Password entry page
│   ├── forgot-password/       # Password reset page
│   ├── welcome/               # Welcome page after auth
│   ├── layout.tsx             # Root layout
│   ├── page.tsx               # Landing page
│   └── globals.css            # Global styles
├── lib/
│   ├── mock-db.ts             # Mock database (current)
│   └── auth-helpers.server.ts # Server-side auth utilities
├── components/ui/             # UI components (shadcn/ui)
├── scripts/
│   └── 01-create-tables.sql   # PostgreSQL schema
├── package.json               # Dependencies
└── README.md                  # This file
```

## Testing the App

### Test User Journey

1. **First Time User**:
   ```
   Phone: +1 8459748495
   OTP: (shown on screen, e.g., 123456)
   Name: John M. Doe
   DOB: 1990-01-15
   Email: john@example.com (optional)
   Passport: AB1234567
   Password: MySecure123!
   Enable Face Auth: ON
   ```

2. **Returning User**:
   ```
   Phone: +1 8459748495
   OTP: (shown on screen)
   Password: MySecure123!
   → Direct to Welcome page
   ```

3. **Forgot Password**:
   ```
   Phone: +1 8459748495
   DOB: 1990-01-15
   Passport: AB1234567
   New Password: NewSecure456!
   ```

## Common VS Code Commands

| Task | Command |
|------|---------|
| Open Terminal | `` Ctrl + ` `` |
| Run Dev Server | `npm run dev` |
| Stop Server | `Ctrl + C` in terminal |
| Install Packages | `npm install` |
| Build for Production | `npm run build` |

## Troubleshooting

### Issue: "npm: command not found"
**Solution**: Install Node.js from [nodejs.org](https://nodejs.org/)

### Issue: "Port 3000 is already in use"
**Solution**: 
- Stop other applications using port 3000
- Or change port: `npm run dev -- -p 3001`

### Issue: "Module not found"
**Solution**: 
```bash
rm -rf node_modules package-lock.json
npm install
```

### Issue: OTP not working
**Check**: The OTP is displayed on screen in development mode. Look for the green box showing "Development OTP: XXXXXX"

### Issue: Can't sign in after registration
**Check**: Make sure you completed the "Create Password" step after signup

## Browser Console Debugging

To see detailed logs:
1. Open browser (Chrome/Firefox)
2. Press `F12` or `Right-click` → `Inspect`
3. Go to `Console` tab
4. Look for `[v0]` prefixed messages showing database operations

## Mobile Testing

Test on mobile devices:
1. Find your computer's local IP (e.g., `192.168.1.100`)
2. Make sure phone and computer are on same WiFi
3. On phone browser, go to `http://YOUR_IP:3000`

## Production Deployment

### Deploy to Vercel (Recommended)

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin your-github-repo-url
   git push -u origin main
   ```

2. **Deploy to Vercel**:
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Add environment variables (if using PostgreSQL)
   - Click "Deploy"

3. **Add SMS Service**:
   - Sign up for [Twilio](https://www.twilio.com)
   - Get API credentials
   - Update `app/api/auth/send-otp/route.ts` to use real SMS

## Security Considerations

- **Passwords**: Hashed with bcryptjs (10 salt rounds)
- **OTP Expiration**: 10 minutes
- **Session Management**: Currently uses sessionStorage (upgrade to HTTP-only cookies for production)
- **Input Validation**: All inputs validated on server-side
- **SQL Injection**: Protected with parameterized queries (when using PostgreSQL)

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **UI Components**: Radix UI + shadcn/ui
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Database**: Mock (in-memory) → PostgreSQL (production)
- **Password Hashing**: bcryptjs

## Package.json Scripts

```json
{
  "dev": "Start development server",
  "build": "Build for production",
  "start": "Start production server",
  "lint": "Run ESLint"
}
```

## Next Steps

1. **Test All Flows**: Try sign up, sign in, and forgot password
2. **Customize UI**: Update colors in `app/globals.css`
3. **Add Real SMS**: Integrate Twilio or similar service
4. **Setup PostgreSQL**: Connect to real database
5. **Deploy**: Push to Vercel or similar platform
>>>>>>> 987870c8d1c30e8509a7f67964ec74d0bcd8cb0d
