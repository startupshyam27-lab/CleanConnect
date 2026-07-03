import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// Comprehensive list of major Indian cities by state
const INDIAN_CITIES = {
    'Maharashtra': ['Mumbai', 'Pune', 'Nagpur', 'Nashik', 'Aurangabad', 'Thane', 'Navi Mumbai', 'Solapur', 'Kolhapur'],
    'Delhi': ['New Delhi', 'Delhi'],
    'Karnataka': ['Bangalore', 'Mysore', 'Mangalore', 'Hubli', 'Belgaum'],
    'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Tiruchirappalli', 'Salem', 'Tirunelveli'],
    'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar'],
    'Andhra Pradesh': ['Visakhapatnam', 'Vijayawada', 'Guntur', 'Tirupati', 'Nellore'],
    'Gujarat': ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Bhavnagar', 'Jamnagar'],
    'West Bengal': ['Kolkata', 'Howrah', 'Durgapur', 'Asansol', 'Siliguri'],
    'Rajasthan': ['Jaipur', 'Jodhpur', 'Udaipur', 'Kota', 'Ajmer', 'Bikaner'],
    'Uttar Pradesh': ['Lucknow', 'Kanpur', 'Agra', 'Varanasi', 'Meerut', 'Allahabad', 'Ghaziabad', 'Noida'],
    'Madhya Pradesh': ['Indore', 'Bhopal', 'Jabalpur', 'Gwalior', 'Ujjain'],
    'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala', 'Bathinda'],
    'Haryana': ['Faridabad', 'Gurgaon', 'Panipat', 'Ambala', 'Rohtak'],
    'Bihar': ['Patna', 'Gaya', 'Bhagalpur', 'Muzaffarpur', 'Darbhanga'],
    'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela', 'Berhampur'],
    'Kerala': ['Thiruvananthapuram', 'Kochi', 'Kozhikode', 'Thrissur', 'Kollam'],
    'Jharkhand': ['Ranchi', 'Jamshedpur', 'Dhanbad', 'Bokaro'],
    'Assam': ['Guwahati', 'Silchar', 'Dibrugarh', 'Jorhat'],
    'Chhattisgarh': ['Raipur', 'Bhilai', 'Bilaspur', 'Korba'],
    'Uttarakhand': ['Dehradun', 'Haridwar', 'Roorkee', 'Haldwani'],
    'Goa': ['Panaji', 'Margao', 'Vasco da Gama'],
    'Chandigarh': ['Chandigarh'],
    'Puducherry': ['Puducherry'],
};

// Common area types for Indian cities
const COMMON_AREAS = [
    'City Center', 'Old City', 'New Town', 'Railway Station Area',
    'Bus Stand Area', 'Market Area', 'Industrial Area', 'Residential Area',
    'Commercial Area', 'IT Park Area', 'Airport Area', 'University Area'
];

async function main() {
    console.log('🌱 Starting database seed...');

    // Clear existing data (in order of dependencies)
    await prisma.review.deleteMany();
    await prisma.booking.deleteMany();
    await prisma.favorite.deleteMany();
    await prisma.report.deleteMany();
    await prisma.notification.deleteMany();
    await prisma.availabilityStatus.deleteMany();
    await prisma.subscription.deleteMany();
    await prisma.worker.deleteMany();
    await prisma.user.deleteMany();
    await prisma.area.deleteMany();
    await prisma.city.deleteMany();
    await prisma.subscriptionPlan.deleteMany();

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = await prisma.user.create({
        data: {
            phone: '9999999999',
            email: 'admin@cleanconnect.com',
            password: adminPassword,
            role: 'ADMIN',
        },
    });
    console.log('✅ Admin user created');

    // Create all cities and areas
    let cityCount = 0;
    let areaCount = 0;

    for (const [state, cities] of Object.entries(INDIAN_CITIES)) {
        for (const cityName of cities) {
            const city = await prisma.city.create({
                data: { name: cityName },
            });
            cityCount++;

            // Create common areas for each city
            for (const areaName of COMMON_AREAS) {
                await prisma.area.create({
                    data: { name: areaName, cityId: city.id },
                });
                areaCount++;
            }
        }
    }

    console.log(`✅ Total: ${cityCount} cities, ${areaCount} areas created`);

    // Create subscription plans
    const plan1Month = await prisma.subscriptionPlan.create({
        data: {
            name: '1 Month',
            durationDays: 30,
            price: 1000,
            isActive: true,
        },
    });

    const plan3Months = await prisma.subscriptionPlan.create({
        data: {
            name: '3 Months',
            durationDays: 90,
            price: 1500,
            isActive: true,
        },
    });

    const plan6Months = await prisma.subscriptionPlan.create({
        data: {
            name: '6 Months',
            durationDays: 180,
            price: 4000,
            isActive: true,
        },
    });

    console.log('✅ Subscription plans created');


    console.log('\n🎉 Database seed completed successfully!');
}

main()
    .catch((e) => {
        console.error('❌ Seed error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
