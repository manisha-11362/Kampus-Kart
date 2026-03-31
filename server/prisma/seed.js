const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const categories = [
  { name: 'Electronics', slug: 'electronics', icon: '📱' },
  { name: 'Books and Notes', slug: 'books-and-notes', icon: '📚' },
  { name: 'Clothing', slug: 'clothing', icon: '👕' },
  { name: 'Sports and Fitness', slug: 'sports-and-fitness', icon: '⚽' },
  { name: 'Furniture and Appliances', slug: 'furniture-and-appliances', icon: '🪑' },
  { name: 'Stationery', slug: 'stationery', icon: '✏️' },
  { name: 'Cycles and Vehicles', slug: 'cycles-and-vehicles', icon: '🚲' },
  { name: 'Miscellaneous', slug: 'miscellaneous', icon: '📦' },
];

const campusLocations = Array.from({ length: 30 }, (_, i) => i + 1);

const demoItems = [
  {
    title: 'iPhone 12 Pro',
    description: 'Well maintained iPhone 12 Pro, 128GB storage, comes with original charger and box. Minor scratches on back.',
    condition: 'GOOD',
    type: 'BUY',
    buyPrice: 24000,
    campusLocation: 3,
    categorySlug: 'electronics',
    images: [],
  },
  {
    title: 'Data Structures Textbook',
    description: 'Classic DSA book by Cormen. All pages intact, some highlights in chapter 3 and 4. Perfect for exam prep.',
    condition: 'GOOD',
    type: 'RENT',
    rentPrice: 40,
    rentUnit: 'PER_WEEK',
    campusLocation: 7,
    categorySlug: 'books-and-notes',
    images: [],
  },
  {
    title: 'Dell Inspiron 15',
    description: 'Dell Inspiron 15, Core i5 8th gen, 8GB RAM, 256GB SSD. Battery backup 4 hours. Charger included.',
    condition: 'GOOD',
    type: 'BOTH',
    buyPrice: 32000,
    rentPrice: 200,
    rentUnit: 'PER_DAY',
    campusLocation: 12,
    categorySlug: 'electronics',
    images: [],
  },
  {
    title: 'Cricket Kit',
    description: 'Full cricket kit — bat, pads, gloves, helmet. Slightly used, all equipment in good condition.',
    condition: 'FAIR',
    type: 'RENT',
    rentPrice: 150,
    rentUnit: 'PER_DAY',
    campusLocation: 5,
    categorySlug: 'sports-and-fitness',
    images: [],
  },
  {
    title: 'Study Table',
    description: 'Wooden study table, 4 feet wide. Easy to assemble and disassemble. Good for hostel room.',
    condition: 'GOOD',
    type: 'BUY',
    buyPrice: 1500,
    campusLocation: 18,
    categorySlug: 'furniture-and-appliances',
    images: [],
  },
  {
    title: 'Cycle — Hero Sprint',
    description: 'Hero Sprint 21 speed cycle. Good condition, tyres recently changed. Ideal for campus commute.',
    condition: 'GOOD',
    type: 'BOTH',
    buyPrice: 4500,
    rentPrice: 50,
    rentUnit: 'PER_DAY',
    campusLocation: 2,
    categorySlug: 'cycles-and-vehicles',
    images: [],
  },
  {
    title: 'Engineering Drawing Set',
    description: 'Complete drawing set — drafter, compass, set squares, scale. Used for one semester only.',
    condition: 'LIKE_NEW',
    type: 'BUY',
    buyPrice: 350,
    campusLocation: 9,
    categorySlug: 'stationery',
    images: [],
  },
  {
    title: 'Noise Cancelling Headphones',
    description: 'Sony WH-1000XM4 headphones. Excellent sound quality, ANC working perfectly. Comes with case.',
    condition: 'LIKE_NEW',
    type: 'BOTH',
    buyPrice: 18000,
    rentPrice: 100,
    rentUnit: 'PER_DAY',
    campusLocation: 6,
    categorySlug: 'electronics',
    images: [],
  },
];

const generateDemoProductId = (index) => {
  const year = new Date().getFullYear();
  const num = String(index + 1).padStart(5, '0');
  return `KK-ITEM-${year}-DEMO${num}`;
};

async function main() {
  console.log('Seeding categories...');

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
  }

  console.log('Categories seeded.');

  console.log('Seeding demo items...');

  let demoUser = await prisma.user.findFirst({
    where: { isDemo: true },
  });

  if (!demoUser) {
    const bcrypt = require('bcryptjs');
    const crypto = require('crypto');
    const passwordHash = await bcrypt.hash('DemoUser@123', 12);

    demoUser = await prisma.user.create({
      data: {
        memberId: 'KK00DEMO',
        name: 'Demo User',
        email: 'demo@kampuskart.internal',
        passwordHash,
        isVerified: true,
        isDemo: true,
        referralCode: 'DEMO0000',
        wallet: {
          create: {
            cashBalance: 0,
            earnedCredits: 0,
            purchasedCredits: 0,
          },
        },
      },
    });
  }

  for (let i = 0; i < demoItems.length; i++) {
    const item = demoItems[i];
    const category = await prisma.category.findUnique({
      where: { slug: item.categorySlug },
    });

    const productId = generateDemoProductId(i);

    await prisma.item.upsert({
      where: { id: productId },
      update: {},
      create: {
        id: productId,
        sellerId: demoUser.id,
        categoryId: category.id,
        title: item.title,
        description: item.description,
        condition: item.condition,
        type: item.type,
        buyPrice: item.buyPrice || null,
        rentPrice: item.rentPrice || null,
        rentUnit: item.rentUnit || null,
        quantity: 1,
        campusLocation: item.campusLocation,
        images: item.images,
        status: 'AVAILABLE',
        isDemo: true,
      },
    });
  }

  console.log('Demo items seeded.');
  console.log('Seeding complete.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });