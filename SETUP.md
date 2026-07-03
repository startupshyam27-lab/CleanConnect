# Quick Setup Instructions for CleanConnect

## ⚠️ Node.js Required

Node.js is not currently installed on your system. Follow these steps:

### Step 1: Install Node.js

1. **Download Node.js:**
   - Visit: https://nodejs.org/
   - Download the **LTS version** (recommended)
   - Choose Windows Installer (.msi)

2. **Install Node.js:**
   - Run the downloaded installer
   - Click "Next" through the installation wizard
   - Accept the license agreement
   - Use default installation location
   - **Important:** Make sure "Add to PATH" is checked
   - Click "Install"
   - Restart your terminal/command prompt after installation

3. **Verify Installation:**
   Open a NEW terminal and run:
   ```bash
   node --version
   npm --version
   ```
   You should see version numbers (e.g., v20.x.x)

---

### Step 2: Install Project Dependencies

Once Node.js is installed, run:

```bash
cd C:\Users\Shyam\Desktop\CleanConnect
npm install
```

This will install all required packages (~5 minutes).

---

### Step 3: Set Up Supabase Database

1. **Create Supabase Account:**
   - Go to: https://supabase.com
   - Sign up for free account
   - Create a new project

2. **Get Database URL:**
   - In your Supabase project, go to: Settings → Database
   - Copy the "Connection string" (URI format)
   - It looks like: `postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres`

3. **Create .env file:**
   - Copy `.env.example` to `.env`
   - Paste your database URL
   - Generate NextAuth secret (see below)

---

### Step 4: Configure Environment Variables

Create a file named `.env` in the CleanConnect folder with:

```env
# Database (from Supabase)
DATABASE_URL="your-supabase-connection-string-here"

# NextAuth (generate with: openssl rand -base64 32)
NEXTAUTH_SECRET="generate-a-random-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Supabase (optional - for file uploads)
NEXT_PUBLIC_SUPABASE_URL="https://[YOUR-PROJECT-REF].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key-from-supabase"
```

**To generate NEXTAUTH_SECRET:**
- Windows: Use any random 32-character string
- Or use: https://generate-secret.vercel.app/32

---

### Step 5: Initialize Database

Run these commands in order:

```bash
# Generate Prisma client
npm run db:generate

# Push schema to Supabase
npm run db:push

# Seed initial data (cities, plans, admin user)
npm run db:seed
```

---

### Step 6: Run the Application

```bash
npm run dev
```

The app will start at: **http://localhost:3000**

---

## 🎯 Quick Test

1. Open browser: http://localhost:3000
2. Click "Sign Up"
3. Create a worker account
4. Complete profile
5. Try subscribing to a plan

**Admin Login:**
- Email: admin@cleanconnect.com
- Password: admin123

---

## ❓ Troubleshooting

**"npm not found":**
- Restart your terminal after installing Node.js
- Make sure Node.js installation completed successfully

**Database connection error:**
- Verify DATABASE_URL in .env is correct
- Check Supabase project is active
- Ensure password is included in connection string

**Port 3000 in use:**
- Run on different port: `npm run dev -- -p 3001`

---

## 📞 Need Help?

Check the full README.md for detailed documentation.
