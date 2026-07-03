# CleanConnect - Test Accounts

## 🎯 Quick Login Credentials

### 👨‍💼 Admin Account
- **Email:** admin@cleanconnect.com
- **Password:** admin123
- **Access:** Full admin dashboard

---

### 👷 Worker Accounts (Password: worker123)

#### 1. Priya Sharma (Female, Mumbai Andheri)
- **Email:** priya.sharma@example.com
- **Status:** ✅ Active Subscription (3 Months)
- **Availability:** 🟢 Available
- **Services:** Regular Cleaning, Deep Cleaning, Kitchen Cleaning
- **Phone:** 9876543210

#### 2. Rahul Verma (Male, Mumbai Bandra)
- **Email:** rahul.verma@example.com
- **Status:** ✅ Active Subscription (1 Month)
- **Availability:** 🟢 Available
- **Services:** Regular Cleaning, Floor Mopping, Dusting
- **Phone:** 9876543211

#### 3. Anjali Singh (Female, Delhi Connaught Place)
- **Email:** anjali.singh@example.com
- **Status:** ✅ Active Subscription (6 Months)
- **Availability:** 🔴 Busy (toggle OFF)
- **Services:** Deep Cleaning, Bathroom Cleaning, Window Cleaning
- **Phone:** 9876543212

#### 4. Amit Patel (Male, Bangalore Koramangala)
- **Email:** amit.patel@example.com
- **Status:** ✅ Active Subscription (3 Months)
- **Availability:** 🟢 Available
- **Services:** Regular Cleaning, Kitchen Cleaning, Utensil Washing
- **Phone:** 9876543213

#### 5. Sunita Desai (Female, Pune Viman Nagar)
- **Email:** sunita.desai@example.com
- **Status:** ❌ Expired Subscription
- **Availability:** 🔴 Unavailable (cannot toggle until renewed)
- **Services:** Regular Cleaning, Deep Cleaning
- **Phone:** 9876543214

---

### 🏠 Homeowner Accounts (Password: homeowner123)

#### 1. Rajesh Kumar
- **Email:** rajesh.kumar@example.com

#### 2. Meera Reddy
- **Email:** meera.reddy@example.com

#### 3. Vikram Shah
- **Email:** vikram.shah@example.com

---

## 🧪 Testing Scenarios

### Test Worker Features:
1. **Login as Priya** → Toggle availability ON/OFF
2. **Login as Sunita** → See expired subscription warning, try to subscribe
3. **Login as Rahul** → View profile, edit services

### Test Homeowner Features:
1. **Login as Rajesh** → Select Mumbai → Andheri → See Priya (available)
2. **Login as Meera** → Select Mumbai → Bandra → See Rahul (available)
3. **Login as Vikram** → Select Delhi → CP → See Anjali is NOT listed (busy)

### Test Admin Features:
1. **Login as Admin** → View dashboard stats
2. Manage workers, plans, cities

---

## 📍 Available Cities & Areas

### Mumbai
- Andheri, Bandra, Borivali, Powai, Thane

### Delhi
- Connaught Place, Dwarka, Rohini, Saket, Vasant Kunj

### Bangalore
- Indiranagar, Koramangala, Whitefield, HSR Layout, Marathahalli

### Pune
- Hinjewadi, Kothrud, Viman Nagar, Wakad, Baner

---

## 💰 Subscription Plans

1. **1 Month** - ₹1,000 (30 days)
2. **3 Months** - ₹1,500 (90 days) - RECOMMENDED
3. **6 Months** - ₹4,000 (180 days)

---

## ✅ Features to Test

- [x] Worker signup and profile creation
- [x] Homeowner signup
- [x] Worker subscription purchase
- [x] Availability toggle (ON/OFF)
- [x] Location-based worker search
- [x] Gender filtering
- [x] Call worker functionality
- [x] Subscription expiry handling
- [x] Admin dashboard

---

**Application URL:** http://localhost:3001
