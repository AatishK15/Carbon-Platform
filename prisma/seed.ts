import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import bcrypt from 'bcryptjs';

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL || 'file:./dev.db',
});
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding database...');

  // ============================================================
  // 1. Create Admin User
  // ============================================================
  const adminPassword = await bcrypt.hash('Admin@123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@carbontrack.io' },
    update: {},
    create: {
      email: 'admin@carbontrack.io',
      name: 'Admin',
      passwordHash: adminPassword,
      role: 'ADMIN',
      points: 0,
      streak: 0,
      totalEmissions: 0,
    },
  });
  console.log(`✅ Admin user created: ${admin.email}`);

  // Create demo user
  const demoPassword = await bcrypt.hash('Demo@123', 12);
  const demo = await prisma.user.upsert({
    where: { email: 'demo@carbontrack.io' },
    update: {},
    create: {
      email: 'demo@carbontrack.io',
      name: 'Alex Green',
      passwordHash: demoPassword,
      role: 'USER',
      points: 350,
      streak: 12,
      totalEmissions: 1245.5,
    },
  });
  console.log(`✅ Demo user created: ${demo.email}`);

  // ============================================================
  // 2. Seed Emission Factors
  // ============================================================
  const emissionFactors = [
    // Transport
    { category: 'transport', subcategory: 'car', label: 'Gasoline Car (per km)', factor: 0.21, unit: 'km', source: 'EPA' },
    { category: 'transport', subcategory: 'car', label: 'Diesel Car (per km)', factor: 0.17, unit: 'km', source: 'EPA' },
    { category: 'transport', subcategory: 'car', label: 'Electric Car (per km)', factor: 0.05, unit: 'km', source: 'IEA' },
    { category: 'transport', subcategory: 'car', label: 'Hybrid Car (per km)', factor: 0.12, unit: 'km', source: 'EPA' },
    { category: 'transport', subcategory: 'public', label: 'Bus (per km)', factor: 0.089, unit: 'km', source: 'DEFRA' },
    { category: 'transport', subcategory: 'public', label: 'Train (per km)', factor: 0.041, unit: 'km', source: 'DEFRA' },
    { category: 'transport', subcategory: 'public', label: 'Subway/Metro (per km)', factor: 0.033, unit: 'km', source: 'DEFRA' },
    { category: 'transport', subcategory: 'flight', label: 'Domestic Flight (per km)', factor: 0.255, unit: 'km', source: 'ICAO' },
    { category: 'transport', subcategory: 'flight', label: 'International Flight (per km)', factor: 0.195, unit: 'km', source: 'ICAO' },
    { category: 'transport', subcategory: 'other', label: 'Motorcycle (per km)', factor: 0.113, unit: 'km', source: 'EPA' },
    { category: 'transport', subcategory: 'other', label: 'Bicycle / Walking', factor: 0, unit: 'km', source: 'N/A' },
    { category: 'transport', subcategory: 'other', label: 'Taxi/Rideshare (per km)', factor: 0.23, unit: 'km', source: 'EPA' },

    // Electricity
    { category: 'electricity', subcategory: 'grid', label: 'Grid Electricity - US Average (per kWh)', factor: 0.42, unit: 'kWh', source: 'EPA eGRID' },
    { category: 'electricity', subcategory: 'grid', label: 'Grid Electricity - EU Average (per kWh)', factor: 0.28, unit: 'kWh', source: 'EEA' },
    { category: 'electricity', subcategory: 'grid', label: 'Grid Electricity - India (per kWh)', factor: 0.82, unit: 'kWh', source: 'CEA' },
    { category: 'electricity', subcategory: 'grid', label: 'Grid Electricity - UK (per kWh)', factor: 0.23, unit: 'kWh', source: 'DEFRA' },
    { category: 'electricity', subcategory: 'grid', label: 'Grid Electricity - China (per kWh)', factor: 0.58, unit: 'kWh', source: 'IEA' },
    { category: 'electricity', subcategory: 'renewable', label: 'Solar Power (per kWh)', factor: 0.04, unit: 'kWh', source: 'IPCC' },
    { category: 'electricity', subcategory: 'renewable', label: 'Wind Power (per kWh)', factor: 0.01, unit: 'kWh', source: 'IPCC' },
    { category: 'electricity', subcategory: 'appliance', label: 'Air Conditioning (per hour)', factor: 1.5, unit: 'hours', source: 'DOE' },
    { category: 'electricity', subcategory: 'appliance', label: 'Heating (per hour)', factor: 2.0, unit: 'hours', source: 'DOE' },
    { category: 'electricity', subcategory: 'appliance', label: 'Washing Machine (per load)', factor: 0.6, unit: 'loads', source: 'DOE' },
    { category: 'electricity', subcategory: 'appliance', label: 'Dryer (per load)', factor: 2.4, unit: 'loads', source: 'DOE' },

    // Food
    { category: 'food', subcategory: 'meat', label: 'Beef (per kg)', factor: 27.0, unit: 'kg', source: 'Poore & Nemecek 2018' },
    { category: 'food', subcategory: 'meat', label: 'Lamb (per kg)', factor: 39.2, unit: 'kg', source: 'Poore & Nemecek 2018' },
    { category: 'food', subcategory: 'meat', label: 'Pork (per kg)', factor: 12.1, unit: 'kg', source: 'Poore & Nemecek 2018' },
    { category: 'food', subcategory: 'meat', label: 'Poultry (per kg)', factor: 6.9, unit: 'kg', source: 'Poore & Nemecek 2018' },
    { category: 'food', subcategory: 'seafood', label: 'Fish (farmed, per kg)', factor: 5.1, unit: 'kg', source: 'Poore & Nemecek 2018' },
    { category: 'food', subcategory: 'seafood', label: 'Shrimp (per kg)', factor: 11.8, unit: 'kg', source: 'Poore & Nemecek 2018' },
    { category: 'food', subcategory: 'dairy', label: 'Cheese (per kg)', factor: 13.5, unit: 'kg', source: 'Poore & Nemecek 2018' },
    { category: 'food', subcategory: 'dairy', label: 'Milk (per liter)', factor: 3.2, unit: 'liters', source: 'Poore & Nemecek 2018' },
    { category: 'food', subcategory: 'dairy', label: 'Eggs (per dozen)', factor: 4.8, unit: 'dozen', source: 'Poore & Nemecek 2018' },
    { category: 'food', subcategory: 'plant', label: 'Rice (per kg)', factor: 4.0, unit: 'kg', source: 'Poore & Nemecek 2018' },
    { category: 'food', subcategory: 'plant', label: 'Vegetables (per kg)', factor: 0.4, unit: 'kg', source: 'Poore & Nemecek 2018' },
    { category: 'food', subcategory: 'plant', label: 'Fruits (per kg)', factor: 0.7, unit: 'kg', source: 'Poore & Nemecek 2018' },
    { category: 'food', subcategory: 'plant', label: 'Legumes (per kg)', factor: 0.9, unit: 'kg', source: 'Poore & Nemecek 2018' },
    { category: 'food', subcategory: 'beverage', label: 'Coffee (per cup)', factor: 0.21, unit: 'cups', source: 'Various' },
    { category: 'food', subcategory: 'beverage', label: 'Beer (per pint)', factor: 0.3, unit: 'pints', source: 'Various' },

    // Waste
    { category: 'waste', subcategory: 'landfill', label: 'General Waste to Landfill (per kg)', factor: 0.58, unit: 'kg', source: 'EPA WARM' },
    { category: 'waste', subcategory: 'landfill', label: 'Food Waste to Landfill (per kg)', factor: 0.75, unit: 'kg', source: 'EPA WARM' },
    { category: 'waste', subcategory: 'recycling', label: 'Recycled Paper (per kg)', factor: -0.2, unit: 'kg', source: 'EPA WARM' },
    { category: 'waste', subcategory: 'recycling', label: 'Recycled Plastic (per kg)', factor: -0.35, unit: 'kg', source: 'EPA WARM' },
    { category: 'waste', subcategory: 'recycling', label: 'Recycled Glass (per kg)', factor: -0.15, unit: 'kg', source: 'EPA WARM' },
    { category: 'waste', subcategory: 'recycling', label: 'Recycled Metal (per kg)', factor: -1.5, unit: 'kg', source: 'EPA WARM' },
    { category: 'waste', subcategory: 'composting', label: 'Composted Organic Waste (per kg)', factor: 0.1, unit: 'kg', source: 'EPA WARM' },

    // Lifestyle
    { category: 'lifestyle', subcategory: 'shopping', label: 'New Clothing Item', factor: 10.0, unit: 'items', source: 'WRAP' },
    { category: 'lifestyle', subcategory: 'shopping', label: 'Electronics Purchase', factor: 50.0, unit: 'items', source: 'Various' },
    { category: 'lifestyle', subcategory: 'shopping', label: 'Online Order Delivery', factor: 0.5, unit: 'orders', source: 'MIT' },
    { category: 'lifestyle', subcategory: 'digital', label: 'Video Streaming (per hour)', factor: 0.036, unit: 'hours', source: 'IEA' },
    { category: 'lifestyle', subcategory: 'digital', label: 'Cloud Storage (per GB/month)', factor: 0.01, unit: 'GB', source: 'IEA' },
    { category: 'lifestyle', subcategory: 'water', label: 'Hot Water (per minute of shower)', factor: 0.1, unit: 'minutes', source: 'WaterSense' },
    { category: 'lifestyle', subcategory: 'water', label: 'Bath', factor: 1.0, unit: 'baths', source: 'WaterSense' },
  ];

  for (const factor of emissionFactors) {
    await prisma.emissionFactor.upsert({
      where: {
        category_subcategory_label: {
          category: factor.category,
          subcategory: factor.subcategory,
          label: factor.label,
        },
      },
      update: { factor: factor.factor, unit: factor.unit, source: factor.source },
      create: factor,
    });
  }
  console.log(`✅ ${emissionFactors.length} emission factors seeded`);

  // ============================================================
  // 3. Seed Challenges
  // ============================================================
  const now = new Date();
  const thirtyDaysLater = new Date(now);
  thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);
  const sixtyDaysLater = new Date(now);
  sixtyDaysLater.setDate(sixtyDaysLater.getDate() + 60);

  const challenges = [
    { title: 'Meatless Week', description: 'Go entirely meat-free for 7 days and discover delicious plant-based alternatives.', category: 'food', points: 100, difficulty: 'medium', durationDays: 7, targetReduction: 15, startDate: now, endDate: thirtyDaysLater },
    { title: 'Walk & Cycle Challenge', description: 'Replace all car trips under 5km with walking or cycling for 14 days.', category: 'transport', points: 150, difficulty: 'medium', durationDays: 14, targetReduction: 20, startDate: now, endDate: thirtyDaysLater },
    { title: 'Zero Waste Week', description: 'Produce zero landfill waste for an entire week through recycling and composting.', category: 'waste', points: 120, difficulty: 'hard', durationDays: 7, targetReduction: 25, startDate: now, endDate: thirtyDaysLater },
    { title: 'Energy Saver', description: 'Reduce your electricity consumption by 20% this month compared to last month.', category: 'electricity', points: 200, difficulty: 'hard', durationDays: 30, targetReduction: 20, startDate: now, endDate: sixtyDaysLater },
    { title: 'Public Transit Pioneer', description: 'Use only public transportation for your daily commute for 5 days.', category: 'transport', points: 80, difficulty: 'easy', durationDays: 5, targetReduction: 10, startDate: now, endDate: thirtyDaysLater },
    { title: 'Local Food Hero', description: 'Source all your meals from local producers within 50km for 7 days.', category: 'food', points: 90, difficulty: 'medium', durationDays: 7, targetReduction: 12, startDate: now, endDate: thirtyDaysLater },
    { title: 'Digital Detox', description: 'Reduce your screen time and streaming by 50% for 3 days.', category: 'lifestyle', points: 50, difficulty: 'easy', durationDays: 3, targetReduction: 5, startDate: now, endDate: thirtyDaysLater },
    { title: 'Cold Shower Challenge', description: 'Take only cold showers for 7 days to save hot water energy.', category: 'lifestyle', points: 70, difficulty: 'hard', durationDays: 7, targetReduction: 8, startDate: now, endDate: thirtyDaysLater },
    { title: 'Recycle Everything', description: 'Ensure 100% of your recyclable waste is properly sorted for 14 days.', category: 'waste', points: 60, difficulty: 'easy', durationDays: 14, targetReduction: 10, startDate: now, endDate: thirtyDaysLater },
    { title: 'Carpool Month', description: 'Share rides with at least one other person for all car trips this month.', category: 'transport', points: 180, difficulty: 'medium', durationDays: 30, targetReduction: 18, startDate: now, endDate: sixtyDaysLater },
  ];

  for (const challenge of challenges) {
    await prisma.challenge.upsert({
      where: { id: challenge.title.toLowerCase().replace(/\s+/g, '-') },
      update: {},
      create: { ...challenge, id: challenge.title.toLowerCase().replace(/\s+/g, '-') },
    });
  }
  console.log(`✅ ${challenges.length} challenges seeded`);

  // ============================================================
  // 4. Seed Tips
  // ============================================================
  const tips = [
    { category: 'transport', title: 'Cycle Short Distances', content: 'Replace car trips under 5km with cycling. It\'s healthier and saves approximately 0.21 kg CO₂ per km.', impact: 'high', potentialSaving: 400 },
    { category: 'transport', title: 'Carpool to Work', content: 'Sharing rides with just one other person cuts your commute emissions in half. Try apps like BlaBlaCar or Waze Carpool.', impact: 'high', potentialSaving: 600 },
    { category: 'transport', title: 'Choose Trains Over Planes', content: 'For trips under 800km, trains emit up to 80% less CO₂ than flights. Enjoy the scenic route!', impact: 'high', potentialSaving: 500 },
    { category: 'transport', title: 'Maintain Your Vehicle', content: 'Properly inflated tires and regular engine maintenance can improve fuel efficiency by up to 10%.', impact: 'medium', potentialSaving: 200 },
    { category: 'electricity', title: 'Switch to LED Bulbs', content: 'LED bulbs use 75% less energy than incandescent bulbs and last 25 times longer.', impact: 'medium', potentialSaving: 150 },
    { category: 'electricity', title: 'Unplug Phantom Loads', content: 'Electronics on standby can account for 10% of your electricity bill. Use power strips to easily disconnect.', impact: 'medium', potentialSaving: 180 },
    { category: 'electricity', title: 'Smart Thermostat', content: 'A programmable thermostat can reduce heating/cooling costs by 10-15% by adjusting temperature when you\'re away.', impact: 'high', potentialSaving: 350 },
    { category: 'electricity', title: 'Air Dry Clothes', content: 'Skip the dryer when possible. A clothesline or drying rack saves about 2.4 kg CO₂ per load.', impact: 'medium', potentialSaving: 200 },
    { category: 'food', title: 'Eat More Plant-Based Meals', content: 'Replacing beef with plant proteins just twice a week can save over 500 kg CO₂ per year.', impact: 'high', potentialSaving: 500 },
    { category: 'food', title: 'Reduce Food Waste', content: 'Plan meals, store food properly, and use leftovers. About 30% of food produced is wasted globally.', impact: 'high', potentialSaving: 300 },
    { category: 'food', title: 'Buy Seasonal & Local', content: 'Seasonal produce requires less energy for growing and transportation. Visit local farmers\' markets.', impact: 'medium', potentialSaving: 150 },
    { category: 'food', title: 'Grow Your Own Herbs', content: 'A small herb garden reduces packaging waste and food miles to zero for commonly used seasonings.', impact: 'low', potentialSaving: 30 },
    { category: 'waste', title: 'Start Composting', content: 'Composting food scraps prevents methane release from landfills and creates nutrient-rich soil for gardens.', impact: 'high', potentialSaving: 250 },
    { category: 'waste', title: 'Use Reusable Bags & Bottles', content: 'Switch to reusable bags, water bottles, and coffee cups. A single reusable bag replaces 700+ plastic bags over its lifetime.', impact: 'medium', potentialSaving: 50 },
    { category: 'waste', title: 'Repair Before Replacing', content: 'Extend product life through repair. Manufacturing a new smartphone produces about 70 kg CO₂.', impact: 'high', potentialSaving: 200 },
    { category: 'lifestyle', title: 'Buy Less, Choose Better', content: 'Fast fashion is a major polluter. Invest in quality, durable clothing and consider second-hand options.', impact: 'high', potentialSaving: 350 },
    { category: 'lifestyle', title: 'Reduce Streaming Quality', content: 'Lowering video quality from 4K to 1080p reduces your digital carbon footprint by up to 60%.', impact: 'low', potentialSaving: 20 },
    { category: 'lifestyle', title: 'Shorter Showers', content: 'Cutting shower time by 2 minutes saves about 40 liters of water and significant energy for heating.', impact: 'medium', potentialSaving: 100 },
    { category: 'lifestyle', title: 'Support Green Companies', content: 'Choose brands with verified sustainability certifications and transparent carbon reporting.', impact: 'medium', potentialSaving: 150 },
    { category: 'lifestyle', title: 'Offset Your Flights', content: 'When flying is unavoidable, purchase verified carbon offsets from reputable projects.', impact: 'medium', potentialSaving: 200 },
  ];

  for (const tip of tips) {
    await prisma.tip.upsert({
      where: { id: tip.title.toLowerCase().replace(/\s+/g, '-') },
      update: {},
      create: { ...tip, id: tip.title.toLowerCase().replace(/\s+/g, '-') },
    });
  }
  console.log(`✅ ${tips.length} tips seeded`);

  // ============================================================
  // 5. Seed Offset Projects
  // ============================================================
  const offsets = [
    { name: 'Amazon Rainforest Protection', description: 'Protect 10,000 hectares of pristine Amazon rainforest from deforestation, preserving biodiversity and sequestering carbon.', category: 'reforestation', location: 'Brazil', url: 'https://example.com/amazon', pricePerTon: 15, provider: 'Verra', rating: 4.8 },
    { name: 'Wind Farm - Gujarat', description: 'Support the construction and operation of wind turbines generating 50MW of clean energy for local communities.', category: 'renewable', location: 'India', url: 'https://example.com/wind', pricePerTon: 8, provider: 'Gold Standard', rating: 4.6 },
    { name: 'Ocean Kelp Restoration', description: 'Restore marine kelp forests that sequester CO₂ 20x faster than land-based forests while supporting marine ecosystems.', category: 'ocean', location: 'Australia', url: 'https://example.com/kelp', pricePerTon: 25, provider: 'Blue Carbon', rating: 4.3 },
    { name: 'Clean Cookstoves - Kenya', description: 'Distribute fuel-efficient cookstoves to rural communities, reducing wood fuel consumption by 60% and indoor air pollution.', category: 'community', location: 'Kenya', url: 'https://example.com/cookstoves', pricePerTon: 12, provider: 'Gold Standard', rating: 4.7 },
    { name: 'Mangrove Reforestation', description: 'Plant and protect mangrove forests along tropical coastlines, providing carbon sequestration and coastal storm protection.', category: 'reforestation', location: 'Indonesia', url: 'https://example.com/mangrove', pricePerTon: 18, provider: 'Verra', rating: 4.5 },
    { name: 'Solar Microgrid - Tanzania', description: 'Fund solar microgrids providing clean electricity to off-grid rural communities, replacing diesel generators.', category: 'renewable', location: 'Tanzania', url: 'https://example.com/solar', pricePerTon: 10, provider: 'Gold Standard', rating: 4.4 },
  ];

  for (const offset of offsets) {
    await prisma.offsetProject.upsert({
      where: { id: offset.name.toLowerCase().replace(/\s+/g, '-') },
      update: {},
      create: { ...offset, id: offset.name.toLowerCase().replace(/\s+/g, '-') },
    });
  }
  console.log(`✅ ${offsets.length} offset projects seeded`);

  // ============================================================
  // 6. Seed Demo Emissions for demo user
  // ============================================================
  const demoEmissions = [];
  const categories = ['transport', 'electricity', 'food', 'waste', 'lifestyle'];

  for (let i = 60; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    date.setHours(12, 0, 0, 0);

    // 1-3 entries per day
    const entriesCount = Math.floor(Math.random() * 3) + 1;
    for (let j = 0; j < entriesCount; j++) {
      const cat = categories[Math.floor(Math.random() * categories.length)];
      let co2: number, subcategory: string, quantity: number, unit: string;

      switch (cat) {
        case 'transport':
          co2 = Math.random() * 8 + 0.5;
          subcategory = ['car', 'public', 'flight'][Math.floor(Math.random() * 3)];
          quantity = Math.round(co2 / 0.21);
          unit = 'km';
          break;
        case 'electricity':
          co2 = Math.random() * 5 + 1;
          subcategory = ['grid', 'appliance'][Math.floor(Math.random() * 2)];
          quantity = Math.round(co2 / 0.42);
          unit = 'kWh';
          break;
        case 'food':
          co2 = Math.random() * 6 + 0.3;
          subcategory = ['meat', 'dairy', 'plant'][Math.floor(Math.random() * 3)];
          quantity = Math.round(co2 / 5 * 10) / 10;
          unit = 'kg';
          break;
        case 'waste':
          co2 = Math.random() * 2 + 0.1;
          subcategory = ['landfill', 'recycling', 'composting'][Math.floor(Math.random() * 3)];
          quantity = Math.round(co2 / 0.58 * 10) / 10;
          unit = 'kg';
          break;
        default:
          co2 = Math.random() * 4 + 0.2;
          subcategory = ['shopping', 'digital', 'water'][Math.floor(Math.random() * 3)];
          quantity = Math.round(co2 / 2 * 10) / 10;
          unit = 'items';
      }

      demoEmissions.push({
        userId: demo.id,
        category: cat,
        subcategory,
        quantity,
        unit,
        co2Amount: Math.round(co2 * 100) / 100,
        date,
        notes: null,
      });
    }
  }

  await prisma.emission.createMany({ data: demoEmissions });
  console.log(`✅ ${demoEmissions.length} demo emission entries seeded`);

  // Update demo user total
  const totalDemo = demoEmissions.reduce((sum, e) => sum + e.co2Amount, 0);
  await prisma.user.update({
    where: { id: demo.id },
    data: { totalEmissions: Math.round(totalDemo * 100) / 100 },
  });

  // Seed demo achievements
  await prisma.achievement.createMany({
    data: [
      { userId: demo.id, type: 'first_log', title: 'First Step', description: 'Logged your first carbon emission', icon: '🌱', points: 10 },
      { userId: demo.id, type: 'streak_7', title: 'Week Warrior', description: 'Maintained a 7-day logging streak', icon: '🔥', points: 50 },
    ],
  });
  console.log('✅ Demo achievements seeded');

  console.log('\n🎉 Database seeded successfully!');
  console.log('  Admin: admin@carbontrack.io / Admin@123');
  console.log('  Demo:  demo@carbontrack.io / Demo@123');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
