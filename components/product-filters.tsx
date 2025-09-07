"use client"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { X, Filter } from "lucide-react"

interface Filters {
  category: string
  minPrice: string
  maxPrice: string
  search: string
}

interface ProductFiltersProps {
  filters: Filters
  onFiltersChange: (filters: Filters) => void
}

export function ProductFilters({ filters, onFiltersChange }: ProductFiltersProps) {
  const [categories, setCategories] = useState<string[]>([])
  const [priceRange, setPriceRange] = useState([0, 1000])
  const [tempPriceRange, setTempPriceRange] = useState([0, 1000])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    // Update price range when filters change
    const minPrice = filters.minPrice ? Number.parseFloat(filters.minPrice) : 0
    const maxPrice = filters.maxPrice ? Number.parseFloat(filters.maxPrice) : 1000
    setPriceRange([minPrice, maxPrice])
    setTempPriceRange([minPrice, maxPrice])
  }, [filters.minPrice, filters.maxPrice])

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories")
      if (response.ok) {
        const data = await response.json()
        setCategories(data.categories)
      }
    } catch (error) {
      console.error("Error fetching categories:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCategoryChange = (category: string) => {
    onFiltersChange({
      ...filters,
      category: category === "all" ? "all" : category,
    })
  }

  const handlePriceRangeChange = (values: number[]) => {
    setTempPriceRange(values)
  }

  const handlePriceRangeCommit = (values: number[]) => {
    setPriceRange(values)
    onFiltersChange({
      ...filters,
      minPrice: values[0] > 0 ? values[0].toString() : "",
      maxPrice: values[1] < 1000 ? values[1].toString() : "",
    })
  }

  const handleSearchChange = (search: string) => {
    onFiltersChange({
      ...filters,
      search,
    })
  }

  const clearFilters = () => {
    onFiltersChange({
      category: "all",
      minPrice: "",
      maxPrice: "",
      search: "",
    })
    setPriceRange([0, 1000])
    setTempPriceRange([0, 1000])
  }

  const getActiveFiltersCount = () => {
    let count = 0
    if (filters.category !== "all") count++
    if (filters.minPrice || filters.maxPrice) count++
    if (filters.search) count++
    return count
  }

  const activeFiltersCount = getActiveFiltersCount()

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
            {activeFiltersCount > 0 && (
              <Badge variant="secondary" className="ml-2">
                {activeFiltersCount}
              </Badge>
            )}
          </div>
          {activeFiltersCount > 0 && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Search Filter */}
        <div className="space-y-2">
          <Label htmlFor="search">Search Products</Label>
          <Input
            id="search"
            type="search"
            placeholder="Search by name or description..."
            value={filters.search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        {/* Category Filter */}
        <div className="space-y-2">
          <Label>Category</Label>
          {loading ? (
            <div className="h-10 bg-muted animate-pulse rounded-md" />
          ) : (
            <Select value={filters.category} onValueChange={handleCategoryChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Price Range Filter */}
        <div className="space-y-4">
          <Label>Price Range</Label>
          <div className="px-2">
            <Slider
              value={tempPriceRange}
              onValueChange={handlePriceRangeChange}
              onValueCommit={handlePriceRangeCommit}
              max={1000}
              min={0}
              step={10}
              className="w-full"
            />
          </div>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>${tempPriceRange[0]}</span>
            <span>${tempPriceRange[1]}</span>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label htmlFor="minPrice" className="text-xs">
                Min Price
              </Label>
              <Input
                id="minPrice"
                type="number"
                placeholder="0"
                value={filters.minPrice}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    minPrice: e.target.value,
                  })
                }
                min="0"
                max="1000"
              />
            </div>
            <div>
              <Label htmlFor="maxPrice" className="text-xs">
                Max Price
              </Label>
              <Input
                id="maxPrice"
                type="number"
                placeholder="1000"
                value={filters.maxPrice}
                onChange={(e) =>
                  onFiltersChange({
                    ...filters,
                    maxPrice: e.target.value,
                  })
                }
                min="0"
                max="1000"
              />
            </div>
          </div>
        </div>

        {/* Active Filters Display */}
        {activeFiltersCount > 0 && (
          <div className="space-y-2">
            <Label className="text-xs font-medium">Active Filters</Label>
            <div className="flex flex-wrap gap-2">
              {filters.category !== "all" && (
                <Badge variant="outline" className="text-xs">
                  Category: {filters.category}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-auto p-0 ml-1"
                    onClick={() => handleCategoryChange("all")}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              )}
              {(filters.minPrice || filters.maxPrice) && (
                <Badge variant="outline" className="text-xs">
                  Price: ${filters.minPrice || "0"} - ${filters.maxPrice || "1000"}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-auto p-0 ml-1"
                    onClick={() =>
                      onFiltersChange({
                        ...filters,
                        minPrice: "",
                        maxPrice: "",
                      })
                    }
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              )}
              {filters.search && (
                <Badge variant="outline" className="text-xs">
                  Search: "{filters.search}"
                  <Button variant="ghost" size="sm" className="h-auto p-0 ml-1" onClick={() => handleSearchChange("")}>
                    <X className="h-3 w-3" />
                  </Button>
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Clear All Button */}
        {activeFiltersCount > 0 && (
          <Button variant="outline" onClick={clearFilters} className="w-full bg-transparent">
            Clear All Filters
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
