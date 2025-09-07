// Sample products data for MongoDB Atlas
// This script seeds the database with sample e-commerce products

const { MongoClient } = require("mongodb");


const sampleProducts = [
  {
    name: "Wireless Bluetooth Headphones",
    description: "High-quality wireless headphones with noise cancellation and 30-hour battery life.",
    price: 199.99,
    category: "Electronics",
    image: "/wireless-bluetooth-headphones.jpg",
    stock: 50,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: "Organic Cotton T-Shirt",
    description: "Comfortable and sustainable organic cotton t-shirt available in multiple colors.",
    price: 29.99,
    category: "Clothing",
    image: "/organic-cotton-t-shirt.jpg",
    stock: 100,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: "Smart Fitness Watch",
    description: "Advanced fitness tracking with heart rate monitor, GPS, and smartphone integration.",
    price: 299.99,
    category: "Electronics",
    image: "/smart-fitness-watch.png",
    stock: 25,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: "Leather Crossbody Bag",
    description: "Stylish genuine leather crossbody bag perfect for everyday use.",
    price: 89.99,
    category: "Accessories",
    image: "/leather-crossbody-bag.png",
    stock: 30,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: "Stainless Steel Water Bottle",
    description: "Insulated stainless steel water bottle that keeps drinks cold for 24 hours.",
    price: 24.99,
    category: "Home & Garden",
    image: "/stainless-steel-bottle.png",
    stock: 75,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: "Wireless Phone Charger",
    description: "Fast wireless charging pad compatible with all Qi-enabled devices.",
    price: 39.99,
    category: "Electronics",
    image: "/wireless-phone-charger.jpg",
    stock: 60,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: "Yoga Mat",
    description: "Non-slip yoga mat made from eco-friendly materials, perfect for all yoga practices.",
    price: 49.99,
    category: "Sports & Fitness",
    image: "/rolled-yoga-mat.png",
    stock: 40,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    name: "Coffee Mug Set",
    description: "Set of 4 ceramic coffee mugs with modern design and comfortable handles.",
    price: 34.99,
    category: "Home & Garden",
    image: "/ceramic-coffee-mug-set.png",
    stock: 80,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]

// MongoDB insertion command:
// db.products.insertMany(sampleProducts);

async function seedProducts() {
  const client = new MongoClient('mongodb+srv://ganeshrs1811:ZZ3Em3txcHbrmGg5@demo.esmjcek.mongodb.net/?retryWrites=true&w=majority')

  try {
    await client.connect()
    console.log("Connected to MongoDB")

    const db = client.db("ecommerce")
    const productsCollection = db.collection("products")

    // Check if products already exist
    const existingCount = await productsCollection.countDocuments()
    if (existingCount > 0) {
      console.log(`Database already has ${existingCount} products. Skipping seed.`)
      return
    }

    // Insert sample products
    const result = await productsCollection.insertMany(sampleProducts)
    console.log(`Successfully inserted ${result.insertedCount} products`)

    // Create indexes for better performance
    await productsCollection.createIndex({ name: "text", description: "text" })
    await productsCollection.createIndex({ category: 1 })
    await productsCollection.createIndex({ price: 1 })
    console.log("Created search and filter indexes")
  } catch (error) {
    console.error("Error seeding products:", error)
  } finally {
    await client.close()
    console.log("Database connection closed")
  }
}

// Run the seed function
seedProducts()
