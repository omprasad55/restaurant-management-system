import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { Category } from '../models/Category.js';
import { MenuItem } from '../models/MenuItem.js';
import { Table } from '../models/Table.js';
import { createTableWithQr } from '../services/table.service.js';

const DEMO_CATEGORIES = [
  { name: 'Starters', description: 'Crisp small plates to begin your meal', sortOrder: 1 },
  { name: 'Main Course', description: 'Hearty signature dishes', sortOrder: 2 },
  { name: 'Snacks', description: 'Quick bites and wraps', sortOrder: 3 },
  { name: 'Beverages', description: 'Hot and cold refreshments', sortOrder: 4 },
  { name: 'Desserts', description: 'Sweet finishes', sortOrder: 5 },
];

const DEMO_ITEMS = [
  {
    name: 'Masala Fries',
    category: 'Starters',
    price: 110,
    description: 'Crispy golden fries tossed in house chaat masala.',
    prepTimeMinutes: 10,
    imageUrl: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&q=80',
  },
  {
    name: 'Paneer Tikka',
    category: 'Starters',
    price: 220,
    description: 'Char-grilled cottage cheese marinated in spiced yogurt.',
    prepTimeMinutes: 18,
    imageUrl: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=600&q=80',
  },
  {
    name: 'Veg Burger',
    category: 'Snacks',
    price: 150,
    description: 'Crispy herb patty with fresh lettuce, tomato, and house sauce.',
    prepTimeMinutes: 12,
    imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
    optionGroups: [
      {
        name: 'Size',
        required: true,
        choices: [
          { name: 'Regular', priceDelta: 0 },
          { name: 'Large', priceDelta: 40 },
        ],
      },
      {
        name: 'Add-on',
        required: false,
        choices: [
          { name: 'Extra Cheese', priceDelta: 25 },
          { name: 'Jalapenos', priceDelta: 20 },
        ],
      },
    ],
  },
  {
    name: 'Paneer Wrap',
    category: 'Snacks',
    price: 140,
    description: 'Grilled paneer cubes rolled in soft flatbread with mint chutney.',
    prepTimeMinutes: 12,
    imageUrl: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=600&q=80',
  },
  {
    name: 'Margherita Pizza',
    category: 'Main Course',
    price: 280,
    description: 'Classic tomato sauce, fresh mozzarella, and basil on hand-tossed crust.',
    prepTimeMinutes: 20,
    imageUrl: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=600&q=80',
    optionGroups: [
      {
        name: 'Size',
        required: true,
        choices: [
          { name: 'Medium (10")', priceDelta: 0 },
          { name: 'Large (12")', priceDelta: 90 },
        ],
      },
    ],
  },
  {
    name: 'Cold Coffee',
    category: 'Beverages',
    price: 120,
    description: 'Chilled blended coffee topped with light cocoa dust.',
    prepTimeMinutes: 5,
    imageUrl: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=600&q=80',
  },
  {
    name: 'Chocolate Brownie',
    category: 'Desserts',
    price: 130,
    description: 'Warm fudgy walnut brownie served fresh from the oven.',
    prepTimeMinutes: 8,
    imageUrl: 'https://images.unsplash.com/photo-1564355808539-22fda35bed7e?w=600&q=80',
  },
];

async function run() {
  if (env.isProduction && !env.allowSeedInProduction) {
    throw new Error('Demo seeding is disabled in production.');
  }

  await connectDB();

  const categoryMap = new Map();
  for (const catData of DEMO_CATEGORIES) {
    const normalizedName = catData.name.toLowerCase();
    let cat = await Category.findOne({ normalizedName });
    if (!cat) {
      cat = await Category.create(catData);
      console.log(`Created category: ${cat.name}`);
    }
    categoryMap.set(cat.name, cat._id);
  }

  for (const itemData of DEMO_ITEMS) {
    const existing = await MenuItem.findOne({ name: itemData.name });
    if (!existing) {
      await MenuItem.create({
        name: itemData.name,
        description: itemData.description,
        price: itemData.price,
        category: categoryMap.get(itemData.category),
        imageUrl: itemData.imageUrl,
        prepTimeMinutes: itemData.prepTimeMinutes,
        optionGroups: itemData.optionGroups || [],
        isAvailable: true,
        isActive: true,
      });
      console.log(`Created menu item: ${itemData.name}`);
    }
  }

  console.log('\nDemo tables:');
  for (const num of [1, 2, 3]) {
    const label = `Table ${String(num).padStart(2, '0')}`;
    const existing = await Table.findOne({ tableNumber: num });
    if (existing) {
      console.log(`- ${label} already exists (token: Table#${num}).`);
    } else {
      const { qrToken, qrUrl } = await createTableWithQr({ label, tableNumber: num });
      console.log(`- ${label} created (token: ${qrToken}) -> ${qrUrl}`);
    }
  }

  await disconnectDB();
  console.log('\nDemo seed complete.');
}

run().catch(async (err) => {
  console.error('Seed demo error:', err.message);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
