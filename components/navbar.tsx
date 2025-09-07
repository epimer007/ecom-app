"use client"
import { useState } from "react"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { ShoppingCart, Menu, User, LogOut, Store } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { useCart } from "@/lib/cart-context"
import { AuthModal } from "./auth-modal"
import { CartSheet } from "./cart-sheet"

export function Navbar() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const { user, logout } = useAuth()
  const { cart } = useCart()

  return (
    <>
      <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/80 shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 sm:h-18 items-center justify-between">
            <Link href="/" className="flex items-center space-x-2 sm:space-x-3 group">
              <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
                <Store className="text-primary-foreground h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <span className="font-bold text-lg sm:text-xl text-foreground tracking-tight">ShopHub</span>
            </Link>

            <div className="hidden md:flex items-center space-x-3 lg:space-x-4">
              {user ? (
                <div className="flex items-center space-x-3">
                  <div className="text-right">
                    <p className="text-sm font-medium text-foreground">Hello, {user.firstName}</p>
                    <p className="text-xs text-muted-foreground">Welcome back</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={logout}
                    className="hover:bg-primary hover:text-primary-foreground transition-all duration-200 group"
                  >
                    <LogOut className="h-4 w-4 mr-2 group-hover:text-primary-foreground transition-colors" />
                    Logout
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={() => setIsAuthModalOpen(true)}
                  className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-md hover:shadow-lg transition-all duration-200"
                >
                  <User className="h-4 w-4 mr-2" />
                  Sign In
                </Button>
              )}

              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCartOpen(true)}
                className="relative hover:bg-primary hover:text-primary-foreground hover:border-primary border-border transition-all duration-200 group"
              >
                <ShoppingCart className="h-4 w-4 group-hover:text-primary-foreground transition-colors" />
                {cart.totalItems > 0 && (
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-primary text-primary-foreground border-2 border-background shadow-sm">
                    {cart.totalItems > 99 ? "99+" : cart.totalItems}
                  </Badge>
                )}
              </Button>
            </div>

            <div className="md:hidden flex items-center space-x-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 hover:bg-primary hover:text-primary-foreground transition-all duration-200 rounded-lg group"
              >
                <ShoppingCart className="h-5 w-5 group-hover:text-primary-foreground transition-colors" />
                {cart.totalItems > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-4 w-4 rounded-full p-0 flex items-center justify-center text-xs bg-primary text-primary-foreground border border-background">
                    {cart.totalItems > 9 ? "9+" : cart.totalItems}
                  </Badge>
                )}
              </Button>

              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="sm" className="p-2 hover:bg-muted/80 transition-colors">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-80 sm:w-96 bg-background border-l border-border">
                  <div className="flex flex-col space-y-6 mt-8">
                    <div className="border-t border-border pt-6">
                      {user ? (
                        <div className="space-y-4">
                          <div className="p-4 bg-muted/50 rounded-xl">
                            <p className="text-sm font-medium text-foreground">Hello, {user.firstName}!</p>
                            <p className="text-xs text-muted-foreground mt-1">Welcome back to ShopHub</p>
                          </div>
                          <Button
                            variant="outline"
                            onClick={logout}
                            className="w-full h-11 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-200 bg-transparent group"
                          >
                            <LogOut className="h-4 w-4 mr-2 group-hover:text-primary-foreground transition-colors" />
                            Logout
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="p-4 bg-muted/50 rounded-xl text-center">
                            <p className="text-sm text-muted-foreground">
                              Sign in to access your account and saved items
                            </p>
                          </div>
                          <Button
                            onClick={() => setIsAuthModalOpen(true)}
                            className="w-full h-11 bg-primary hover:bg-primary/90 text-primary-foreground shadow-md"
                          >
                            <User className="h-4 w-4 mr-2" />
                            Sign In
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </nav>

      <AuthModal open={isAuthModalOpen} onOpenChange={setIsAuthModalOpen} />
      <CartSheet open={isCartOpen} onOpenChange={setIsCartOpen} />
    </>
  )
}
