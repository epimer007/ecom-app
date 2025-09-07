"use client"
import { useState } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, Heart, Star } from "lucide-react"
import { useCart } from "@/lib/cart-context"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/lib/auth-context"

interface Product {
  _id: string
  name: string
  description: string
  price: number
  category: string
  image: string
  stock: number
}

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const [loading, setLoading] = useState(false)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const { addToCart } = useCart()
  const { toast } = useToast()
  const { user } = useAuth()

  const handleAddToCart = async () => {
    if (!user) {
      toast({
        title: "Login Required",
        description: "Please log in to add items to your cart.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    const result = await addToCart(product._id, 1)

    if (result.success) {
      toast({
        title: "Added to cart",
        description: `${product.name} has been added to your cart.`,
      })
    } else {
      toast({
        title: "Error",
        description: result.error || "Failed to add item to cart",
        variant: "destructive",
      })
    }
    setLoading(false)
  }

  const handleWishlistToggle = () => {
    setIsWishlisted(!isWishlisted)
    toast({
      title: isWishlisted ? "Removed from wishlist" : "Added to wishlist",
      description: `${product.name} has been ${isWishlisted ? "removed from" : "added to"} your wishlist.`,
    })
  }

  return (
    <Card className="group relative overflow-hidden bg-card border-border hover:shadow-xl hover:shadow-primary/5 transition-all duration-300 hover:-translate-y-1 flex flex-col h-full">
      <CardContent className="p-0 flex-1 flex flex-col">
        <div className="relative aspect-square overflow-hidden bg-muted/30">
          <Image
            src={product.image || "/placeholder.svg?height=300&width=300&query=product"}
            alt={product.name}
            fill
            className="object-cover transition-all duration-500 group-hover:scale-110"
            sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {product.stock <= 5 && product.stock > 0 && (
              <Badge className="bg-amber-500 hover:bg-amber-600 text-white shadow-md">Only {product.stock} left</Badge>
            )}
            {product.stock === 0 && (
              <Badge variant="secondary" className="bg-muted text-muted-foreground shadow-md">
                Out of Stock
              </Badge>
            )}
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleWishlistToggle}
            className="absolute top-3 right-3 h-8 w-8 p-0 bg-background/80 hover:bg-background shadow-md backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300"
          >
            <Heart className={`h-4 w-4 ${isWishlisted ? "fill-red-500 text-red-500" : "text-muted-foreground"}`} />
          </Button>

          <Badge
            variant="outline"
            className="absolute bottom-3 left-3 bg-background/90 backdrop-blur-sm text-xs font-medium border-border/50"
          >
            {product.category}
          </Badge>
        </div>

        <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col">
          <div className="space-y-2 flex-1">
            <h3 className="font-semibold text-base sm:text-lg leading-tight line-clamp-2 text-card-foreground group-hover:text-primary transition-colors duration-200">
              {product.name}
            </h3>
            <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">{product.description}</p>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div className="space-y-1">
              <span className="text-xl sm:text-2xl font-bold text-primary">${product.price.toFixed(2)}</span>
              <div className="flex items-center gap-1">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <span className="text-xs text-muted-foreground ml-1">(4.5)</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Stock</p>
              <p className="text-sm font-medium text-card-foreground">{product.stock}</p>
            </div>
          </div>
        </div>
      </CardContent>

      <CardFooter className="p-4 sm:p-5 pt-0 mt-auto">
        <Button
          onClick={handleAddToCart}
          disabled={loading || product.stock === 0}
          className="w-full h-11 sm:h-12 bg-primary hover:bg-primary/90 text-primary-foreground shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          size="lg"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
              Adding...
            </div>
          ) : product.stock === 0 ? (
            "Out of Stock"
          ) : !user ? (
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" />
              <span className="font-medium">Login to Add to Cart</span>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" />
              <span className="font-medium">Add to Cart</span>
            </div>
          )}
        </Button>
      </CardFooter>
    </Card>
  )
}
