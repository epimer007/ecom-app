"use client"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import Image from "next/image"

interface CartSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CartSheet({ open, onOpenChange }: CartSheetProps) {
  const { cart, updateCartItem, removeFromCart, clearCart, loading } = useCart()

  const handleQuantityChange = async (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      await removeFromCart(productId)
    } else {
      await updateCartItem(productId, newQuantity)
    }
  }

  if (cart.items.length === 0) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="w-full sm:max-w-lg">
          <SheetHeader className="pt-6">
            <SheetTitle className="text-xl font-semibold">Shopping Cart</SheetTitle>
          </SheetHeader>
          <div className="flex flex-col items-center justify-center h-full space-y-4">
            <ShoppingBag className="h-16 w-16 text-muted-foreground" />
            <div className="text-center">
              <h3 className="text-lg font-semibold">Your cart is empty</h3>
              <p className="text-muted-foreground">Add some products to get started</p>
            </div>
            <Button onClick={() => onOpenChange(false)}>Continue Shopping</Button>
          </div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg flex flex-col">
        {/* Header with padding top */}
        <SheetHeader className="pt-6">
          <SheetTitle className="text-xl font-semibold">Shopping Cart</SheetTitle>

          {/* Badge below title, left-aligned */}
          <div className="mt-2 flex justify-start">
            <Badge variant="secondary" className="px-3 py-1 text-sm">
              {cart.totalItems} items
            </Badge>
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto py-4">
          <div className="space-y-4">
            {cart.items.map((item) => (
              <div
                key={item.productId}
                className="flex items-start justify-between p-4 border rounded-lg gap-4"
              >
                {/* Left side: product image + details */}
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="relative h-16 w-16 flex-shrink-0">
                    <Image
                      src={item.product?.image || "/placeholder.svg?height=64&width=64"}
                      alt={item.product?.name || "Product"}
                      fill
                      className="object-cover rounded-md"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-medium text-sm truncate">
                      {item.product?.name || "Unknown Product"}
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      ${item.product?.price?.toFixed(2) || "0.00"}
                    </p>
                  </div>
                </div>

                {/* Right side: quantity controls on top, trash below */}
                <div className="flex flex-col items-center gap-2">
                  {/* Quantity row */}
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleQuantityChange(item.productId, item.quantity - 1)}
                      disabled={loading}
                    >
                      <Minus className="h-3 w-3" />
                    </Button>
                    <span className="w-8 text-center text-sm">{item.quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      className="h-8 w-8"
                      onClick={() => handleQuantityChange(item.productId, item.quantity + 1)}
                      disabled={loading}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>

                  {/* Trash button */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-10 w-10 text-red-600 hover:bg-red-100"
                    onClick={() => removeFromCart(item.productId)}
                    disabled={loading}
                  >
                    <Trash2 className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t pt-4 space-y-4">
          <div className="flex items-center justify-between text-lg font-semibold">
            <span>Total:</span>
            <span>${cart.totalPrice.toFixed(2)}</span>
          </div>

          <div className="space-y-2">
            <Button className="w-full" size="lg">
              Proceed to Checkout
            </Button>
            <Button
              variant="outline"
              className="w-full bg-transparent"
              onClick={() => clearCart()}
              disabled={loading}
            >
              Clear Cart
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
