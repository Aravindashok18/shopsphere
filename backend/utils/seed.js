require('dotenv').config();
const connectDB = require('../config/db');
const User = require('../models/User');
const Product = require('../models/Product');

const sampleProducts = [
  { name: 'Wireless Headphones', description: 'Over-ear Bluetooth headphones with ANC', price: 2499, category: 'Electronics', stock: 40 },
  { name: 'Running Shoes', description: 'Lightweight breathable running shoes', price: 1899, category: 'Footwear', stock: 60 },
  { name: 'Stainless Steel Bottle', description: '1L insulated water bottle', price: 599, category: 'Home', stock: 100 },
  { name: 'Yoga Mat', description: '6mm non-slip yoga mat', price: 799, category: 'Fitness', stock: 75 }
];

async function seed() {
  await connectDB();

  let seller = await User.findOne({ email: 'seller@shopsphere.dev' });
  if (!seller) {
    seller = await User.create({
      name: 'Demo Seller',
      email: 'seller@shopsphere.dev',
      password: 'password123',
      role: 'seller'
    });
  }

  await Product.deleteMany({ seller: seller._id });
  await Product.insertMany(sampleProducts.map((p) => ({ ...p, seller: seller._id })));

  console.log(`Seeded ${sampleProducts.length} products under seller ${seller.email}`);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
