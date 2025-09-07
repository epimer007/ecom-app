import { NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get("category")
    const minPrice = searchParams.get("minPrice")
    const maxPrice = searchParams.get("maxPrice")
    const search = searchParams.get("search")
    const page = Number.parseInt(searchParams.get("page")) || 1
    const limit = Number.parseInt(searchParams.get("limit")) || 12

    const client = await clientPromise
    const db = client.db("ecommerce")
    const products = db.collection("products")

    // Build filter query
    const filter = {}

    if (category && category !== "all") {
      filter.category = category
    }

    if (minPrice || maxPrice) {
      filter.price = {}
      if (minPrice) filter.price.$gte = Number.parseFloat(minPrice)
      if (maxPrice) filter.price.$lte = Number.parseFloat(maxPrice)
    }

    if (search) {
      filter.$or = [{ name: { $regex: search, $options: "i" } }, { description: { $regex: search, $options: "i" } }]
    }

    // Get total count for pagination
    const totalProducts = await products.countDocuments(filter)
    const totalPages = Math.ceil(totalProducts / limit)
    const skip = (page - 1) * limit

    // Fetch products with pagination
    const productList = await products.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray()

    return NextResponse.json({
      products: productList,
      pagination: {
        currentPage: page,
        totalPages,
        totalProducts,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    })
  } catch (error) {
    console.error("Get products error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const { name, description, price, category, image, stock } = await request.json()

    // Validate input
    if (!name || !description || !price || !category || !stock) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 })
    }

    if (price <= 0 || stock < 0) {
      return NextResponse.json({ error: "Price must be positive and stock cannot be negative" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("ecommerce")
    const products = db.collection("products")

    const newProduct = {
      name,
      description,
      price: Number.parseFloat(price),
      category,
      image: image || "/diverse-products-still-life.png",
      stock: Number.parseInt(stock),
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await products.insertOne(newProduct)

    return NextResponse.json({
      message: "Product created successfully",
      product: {
        id: result.insertedId,
        ...newProduct,
      },
    })
  } catch (error) {
    console.error("Create product error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
