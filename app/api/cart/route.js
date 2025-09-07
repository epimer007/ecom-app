import { NextResponse } from "next/server"
import clientPromise from "@/lib/mongodb"
import { verifyToken, getTokenFromRequest } from "@/lib/auth"
import { ObjectId } from "mongodb"

export async function GET(request) {
  try {
    const token = getTokenFromRequest(request)

    if (!token) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 })
    }

    const client = await clientPromise
    const db = client.db("ecommerce")
    const carts = db.collection("cart")
    const products = db.collection("products")

    // Find user's cart
    const cart = await carts.findOne({ userId: new ObjectId(decoded.userId) })

    if (!cart || !cart.items || cart.items.length === 0) {
      return NextResponse.json({
        cart: {
          items: [],
          totalItems: 0,
          totalPrice: 0,
        },
      })
    }

    // Get product details for each cart item
    const cartItemsWithDetails = await Promise.all(
      cart.items.map(async (item) => {
        const product = await products.findOne({ _id: new ObjectId(item.productId) })
        return {
          ...item,
          product: product || null,
        }
      }),
    )

    // Filter out items where product no longer exists
    const validItems = cartItemsWithDetails.filter((item) => item.product !== null)

    // Calculate totals
    const totalItems = validItems.reduce((sum, item) => sum + item.quantity, 0)
    const totalPrice = validItems.reduce((sum, item) => sum + item.quantity * item.product.price, 0)

    return NextResponse.json({
      cart: {
        items: validItems,
        totalItems,
        totalPrice: Number.parseFloat(totalPrice.toFixed(2)),
      },
    })
  } catch (error) {
    console.error("Get cart error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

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

    const { productId, quantity = 1 } = await request.json()

    if (!productId) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 })
    }

    if (!ObjectId.isValid(productId)) {
      return NextResponse.json({ error: "Invalid product ID" }, { status: 400 })
    }

    if (quantity <= 0) {
      return NextResponse.json({ error: "Quantity must be positive" }, { status: 400 })
    }

    const client = await clientPromise
    const db = client.db("ecommerce")
    const carts = db.collection("cart")
    const products = db.collection("products")

    // Check if product exists and has enough stock
    const product = await products.findOne({ _id: new ObjectId(productId) })
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    if (product.stock < quantity) {
      return NextResponse.json({ error: "Insufficient stock" }, { status: 400 })
    }

    const userId = new ObjectId(decoded.userId)

    // Find or create cart
    let cart = await carts.findOne({ userId })

    if (!cart) {
      // Create new cart
      cart = {
        userId,
        items: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      }
      await carts.insertOne(cart)
    }

    // Check if item already exists in cart
    const existingItemIndex = cart.items.findIndex((item) => item.productId.toString() === productId)

    if (existingItemIndex >= 0) {
      // Update existing item quantity
      const newQuantity = cart.items[existingItemIndex].quantity + quantity

      if (product.stock < newQuantity) {
        return NextResponse.json({ error: "Insufficient stock" }, { status: 400 })
      }

      await carts.updateOne(
        { userId, "items.productId": new ObjectId(productId) },
        {
          $set: {
            "items.$.quantity": newQuantity,
            updatedAt: new Date(),
          },
        },
      )
    } else {
      // Add new item to cart
      await carts.updateOne(
        { userId },
        {
          $push: {
            items: {
              productId: new ObjectId(productId),
              quantity,
              price: product.price,
            },
          },
          $set: { updatedAt: new Date() },
        },
      )
    }

    return NextResponse.json({ message: "Item added to cart successfully" })
  } catch (error) {
    console.error("Add to cart error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
