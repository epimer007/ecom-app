"use client"
import { createContext, useContext, useState, useEffect } from "react"
import { useAuth } from "./auth-context"

const CartContext = createContext({})

export function CartProvider({ children }) {
  const [cart, setCart] = useState({ items: [], totalItems: 0, totalPrice: 0 })
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      migrateGuestCartToUser()
      fetchCart()
    } else {
      // Load cart from localStorage for non-authenticated users
      const savedCart = localStorage.getItem("guestCart")
      if (savedCart) {
        try {
          const parsedCart = JSON.parse(savedCart)
          setCart(parsedCart)
        } catch (error) {
          console.error("Error parsing guest cart:", error)
          localStorage.removeItem("guestCart")
        }
      }
    }
  }, [user])

  const migrateGuestCartToUser = async () => {
    const guestCartData = localStorage.getItem("guestCart")
    if (!guestCartData) return

    try {
      const guestCart = JSON.parse(guestCartData)
      if (guestCart.items && guestCart.items.length > 0) {
        // Add each guest cart item to user's cart
        for (const item of guestCart.items) {
          await addToCart(item.productId, item.quantity, false) // false = don't update UI yet
        }
        // Clear guest cart after migration
        localStorage.removeItem("guestCart")
      }
    } catch (error) {
      console.error("Error migrating guest cart:", error)
    }
  }

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token")
    return token ? { Authorization: `Bearer ${token}` } : {}
  }

  const fetchCart = async () => {
    if (!user) return

    try {
      setLoading(true)
      const response = await fetch("/api/cart", {
        headers: getAuthHeaders(),
      })

      if (response.ok) {
        const data = await response.json()
        setCart(data.cart)
      }
    } catch (error) {
      console.error("Error fetching cart:", error)
    } finally {
      setLoading(false)
    }
  }

  const updateGuestCart = (updatedCart) => {
    try {
      localStorage.setItem("guestCart", JSON.stringify(updatedCart))
      setCart(updatedCart)
    } catch (error) {
      console.error("Error saving guest cart:", error)
    }
  }

  const addToCart = async (productId, quantity = 1, shouldRefresh = true) => {
    if (!user) {
      // Handle guest cart in localStorage
      const savedCart = localStorage.getItem("guestCart")
      const guestCart = savedCart ? JSON.parse(savedCart) : { items: [], totalItems: 0, totalPrice: 0 }

      // For guest users, we'll need to fetch product details
      try {
        const response = await fetch(`/api/products/${productId}`)
        if (response.ok) {
          const { product } = await response.json()

          const existingItemIndex = guestCart.items.findIndex((item) => item.productId === productId)

          if (existingItemIndex >= 0) {
            guestCart.items[existingItemIndex].quantity += quantity
          } else {
            guestCart.items.push({
              productId,
              quantity,
              price: product.price,
              product,
            })
          }

          // Recalculate totals
          guestCart.totalItems = guestCart.items.reduce((sum, item) => sum + item.quantity, 0)
          guestCart.totalPrice = Number.parseFloat(
            guestCart.items.reduce((sum, item) => sum + item.quantity * item.price, 0).toFixed(2),
          )

          updateGuestCart(guestCart)
          return { success: true }
        }
      } catch (error) {
        return { success: false, error: "Failed to add item to cart" }
      }
    }

    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ productId, quantity }),
      })

      const data = await response.json()

      if (response.ok) {
        if (shouldRefresh) {
          await fetchCart() // Refresh cart
        }
        return { success: true }
      } else {
        return { success: false, error: data.error }
      }
    } catch (error) {
      return { success: false, error: "Network error" }
    }
  }

  const updateCartItem = async (productId, quantity) => {
    if (!user) {
      // Handle guest cart
      const savedCart = localStorage.getItem("guestCart")
      if (savedCart) {
        try {
          const guestCart = JSON.parse(savedCart)
          const itemIndex = guestCart.items.findIndex((item) => item.productId === productId)

          if (itemIndex >= 0) {
            guestCart.items[itemIndex].quantity = quantity
            guestCart.totalItems = guestCart.items.reduce((sum, item) => sum + item.quantity, 0)
            guestCart.totalPrice = Number.parseFloat(
              guestCart.items.reduce((sum, item) => sum + item.quantity * item.price, 0).toFixed(2),
            )

            updateGuestCart(guestCart)
            return { success: true }
          }
        } catch (error) {
          console.error("Error updating guest cart:", error)
        }
      }
      return { success: false, error: "Item not found" }
    }

    try {
      const response = await fetch(`/api/cart/${productId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({ quantity }),
      })

      const data = await response.json()

      if (response.ok) {
        await fetchCart() // Refresh cart
        return { success: true }
      } else {
        return { success: false, error: data.error }
      }
    } catch (error) {
      return { success: false, error: "Network error" }
    }
  }

  const removeFromCart = async (productId) => {
    if (!user) {
      // Handle guest cart
      const savedCart = localStorage.getItem("guestCart")
      if (savedCart) {
        try {
          const guestCart = JSON.parse(savedCart)
          guestCart.items = guestCart.items.filter((item) => item.productId !== productId)
          guestCart.totalItems = guestCart.items.reduce((sum, item) => sum + item.quantity, 0)
          guestCart.totalPrice = Number.parseFloat(
            guestCart.items.reduce((sum, item) => sum + item.quantity * item.price, 0).toFixed(2),
          )

          updateGuestCart(guestCart)
          return { success: true }
        } catch (error) {
          console.error("Error removing from guest cart:", error)
        }
      }
      return { success: false, error: "Item not found" }
    }

    try {
      const response = await fetch(`/api/cart/${productId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      })

      const data = await response.json()

      if (response.ok) {
        await fetchCart() // Refresh cart
        return { success: true }
      } else {
        return { success: false, error: data.error }
      }
    } catch (error) {
      return { success: false, error: "Network error" }
    }
  }

  const clearCart = async () => {
    if (!user) {
      localStorage.removeItem("guestCart")
      setCart({ items: [], totalItems: 0, totalPrice: 0 })
      return { success: true }
    }

    try {
      const response = await fetch("/api/cart/clear", {
        method: "DELETE",
        headers: getAuthHeaders(),
      })

      const data = await response.json()

      if (response.ok) {
        await fetchCart() // Refresh cart
        return { success: true }
      } else {
        return { success: false, error: data.error }
      }
    } catch (error) {
      return { success: false, error: "Network error" }
    }
  }

  const getCartCount = () => {
    return cart.totalItems || 0
  }

  const isInCart = (productId) => {
    return cart.items.some((item) => item.productId === productId || item.product?._id === productId)
  }

  return (
    <CartContext.Provider
      value={{
        cart,
        loading,
        addToCart,
        updateCartItem,
        removeFromCart,
        clearCart,
        fetchCart,
        getCartCount,
        isInCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
