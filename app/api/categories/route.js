import { NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"

export async function GET() {
  try {
    const client = await clientPromise
    const db = client.db("ecommerce")
    const products = db.collection("products")

    // Get unique categories from products
    const categories = await products.distinct("category")

    return NextResponse.json({
      categories: categories.sort(),
    })
  } catch (error) {
    console.error("Get categories error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
