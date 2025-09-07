import { NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import { verifyToken, getTokenFromRequest } from "@/lib/auth"
import { ObjectId } from "mongodb"

export async function POST(request) {
  try {
    const token = getTokenFromRequest(request)

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const { guestCartItems } = await request.json()

    if (!guestCartItems || !Array.isArray(guestCartItems)) {
      return NextResponse.json({ error: "Invalid guest cart data" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("ecommerce")
    const carts = db.collection("cart")
    const products = db.collection("products")

    const userId = new ObjectId(decoded.userId)

    // Find or create user cart
    let userCart = await carts.findOne({ userId })

    if (!userCart) {
      userCart = {
        userId,
        items: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      await carts.insertOne(userCart)
    }

    // Sync guest cart items with user cart
    for (const guestItem of guestCartItems) {
      if (!ObjectId.isValid(guestItem.productId)) continue

      // Verify product exists and has stock
      const product = await products.findOne({ _id: new ObjectId(guestItem.productId) })
      if (!product || product.stock < guestItem.quantity) continue

      // Check if item already exists in user cart
      const existingItemIndex = userCart.items.findIndex((item) => item.productId.toString() === guestItem.productId)

      if (existingItemIndex >= 0) {
        // Update existing item quantity (don't exceed stock)
        const newQuantity = Math.min(userCart.items[existingItemIndex].quantity + guestItem.quantity, product.stock)

        await carts.updateOne(
          { userId, "items.productId": new ObjectId(guestItem.productId) },
          {
            $set: {
              "items.$.quantity": newQuantity,
              updatedAt: new Date(),
            },
          },
        )
      } else {
        // Add new item to user cart
        await carts.updateOne(
          { userId },
          {
            $push: {
              items: {
                productId: new ObjectId(guestItem.productId),
                quantity: Math.min(guestItem.quantity, product.stock),
                price: product.price,
              },
            },
            $set: { updatedAt: new Date() },
          },
        )
      }
    }

    return NextResponse.json({ message: "Guest cart synced successfully" })
  } catch (error) {
    console.error("Sync cart error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
