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

## Project Structure

```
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
