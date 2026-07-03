# CleanConnect

A production-ready, mobile-first web platform connecting home cleaning workers with homeowners in India through real-time availability and city/area-based discovery.

## 🌟 Features

### For Home Owners
- **Location-based Search**: Find workers in your specific city and area
- **Real-time Availability**: See only workers who are currently available
- **Gender Filter**: Filter workers by gender preference
- **Direct Contact**: Call workers instantly via phone

### For Workers
- **Profile Management**: Create and manage your professional profile
- **Availability Toggle**: Control when you're visible to homeowners
- **Subscription Plans**: Flexible pricing (1 month, 3 months, 6 months)
- **Service Selection**: Showcase your cleaning specialties

### For Admins
- **Worker Management**: Verify and manage worker profiles
- **Subscription Control**: Manage pricing plans and durations
- **Location Management**: Add/edit cities and areas
- **Activity Logs**: Track system actions

## 🚀 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Database**: Supabase (PostgreSQL)
- **ORM**: Prisma
- **Authentication**: NextAuth.js
- **Styling**: Tailwind CSS
- **Language**: TypeScript

## 📋 Prerequisites

Before you begin, ensure you have installed:
- Node.js (v18 or higher)
- npm or yarn
- A Supabase account (free tier available)

## 🛠️ Installation & Setup

### 1. Clone the Repository

```bash
cd CleanConnect
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

Copy the `.env.example` file to `.env`:

```bash
cp .env.example .env
```

Then fill in your environment variables:

```env
# Database (Get from Supabase project settings)
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres"

# NextAuth (Generate secret: openssl rand -base64 32)
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# Supabase (Optional - for file uploads)
NEXT_PUBLIC_SUPABASE_URL="https://[YOUR-PROJECT-REF].supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
```

### 4. Set Up Supabase Database

1. Create a new project at [supabase.com](https://supabase.com)
2. Copy your database connection string from Project Settings → Database
3. Update `DATABASE_URL` in your `.env` file

### 5. Initialize Database

```bash
# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed initial data (cities, areas, subscription plans, admin user)
npm run db:seed
```

### 6. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 👤 Default Admin Credentials

After running the seed script, you can login as admin:

- **Email**: admin@cleanconnect.com
- **Password**: admin123

⚠️ **Important**: Change these credentials in production!

## 📱 User Flows

### Home Owner Flow
1. Login/Signup → Select "Home Owner"
2. Choose City and Area
3. Browse available workers
4. Filter by gender (optional)
5. Call worker directly

### Worker Flow
1. Login/Signup → Select "Worker"
2. Complete profile (name, phone, location, services)
3. Purchase subscription plan
4. Toggle availability ON
5. Receive calls from homeowners

### Admin Flow
1. Login with admin credentials
2. Access admin dashboard
3. Manage workers, plans, and locations

## 🔐 Core Business Logic

### Worker Visibility Rules

A worker is visible to homeowners ONLY when:
1. ✅ Subscription is ACTIVE
2. ✅ Subscription end date > current date
3. ✅ Availability toggle is ON
4. ✅ Worker is verified (not suspended)
5. ✅ Worker matches homeowner's city and area

### Subscription System

- Workers must have an active subscription to toggle availability
- When subscription expires:
  - Worker becomes invisible to homeowners
  - Availability toggle is disabled
  - Worker must renew to become visible again

## 🗂️ Project Structure

```
CleanConnect/
├── prisma/
│   ├── schema.prisma       # Database schema
│   └── seed.ts            # Initial data seeding
├── src/
│   ├── app/
│   │   ├── api/           # API routes
│   │   ├── admin/         # Admin pages
│   │   ├── worker/        # Worker pages
│   │   ├── homeowner/     # Homeowner pages
│   │   ├── layout.tsx     # Root layout
│   │   └── page.tsx       # Login/Signup page
│   ├── components/
│   │   └── ui/            # Reusable UI components
│   ├── lib/
│   │   ├── auth.ts        # NextAuth configuration
│   │   ├── db.ts          # Prisma client
│   │   ├── utils.ts       # Utility functions
│   │   ├── constants.ts   # App constants
│   │   └── validation.ts  # Zod schemas
│   ├── types/             # TypeScript types
│   └── middleware.ts      # Route protection
├── .env.example           # Environment template
├── package.json
└── README.md
```

## 🎨 Design Philosophy

The UI is inspired by Urban Company with:
- Clean, premium Indian aesthetic
- Trust-focused design elements
- Mobile-first responsive layout
- Soft shadows and rounded corners
- Clear call-to-action buttons
- Minimal text, icon-based actions

## 🧪 Testing

### Manual Testing Checklist

**Authentication:**
- [ ] Sign up as Worker
- [ ] Sign up as Home Owner
- [ ] Login with existing credentials
- [ ] Admin login

**Worker Flow:**
- [ ] Complete profile
- [ ] Purchase subscription
- [ ] Toggle availability ON/OFF
- [ ] Verify toggle disabled without subscription

**Homeowner Flow:**
- [ ] Select city and area
- [ ] View available workers
- [ ] Filter by gender
- [ ] Call worker

**Subscription Logic:**
- [ ] Worker with active subscription + toggle ON → Visible
- [ ] Worker with expired subscription → Hidden + toggle disabled
- [ ] Worker with toggle OFF → Hidden

## 🚀 Deployment

### Deploy to Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Environment Variables for Production

Make sure to set in Vercel:
- `DATABASE_URL`
- `NEXTAUTH_SECRET`
- `NEXTAUTH_URL` (your production URL)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 📝 Future Enhancements

- [ ] Real payment gateway (Razorpay/Stripe)
- [ ] SMS notifications
- [ ] Worker ratings and reviews
- [ ] In-app messaging
- [ ] Booking history
- [ ] Push notifications
- [ ] PWA support
- [ ] Multi-language support
- [ ] Document verification for workers

## 🤝 Contributing

This is an MVP. Contributions are welcome for:
- Bug fixes
- Feature enhancements
- UI/UX improvements
- Documentation updates

## 📄 License

This project is for demonstration purposes.

## 🆘 Support

For issues or questions:
1. Check existing documentation
2. Review Prisma schema and API routes
3. Check browser console for errors
4. Verify environment variables are set correctly

## 🎯 Key Commands

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm start               # Start production server

# Database
npm run db:generate     # Generate Prisma client
npm run db:push         # Push schema to database
npm run db:seed         # Seed initial data

# Code Quality
npm run lint            # Run ESLint
npm run type-check      # TypeScript type checking
```

---

Built with ❤️ for CleanConnect
