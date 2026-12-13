"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ShoppingBag } from "lucide-react"
import { OrderLookup } from "@/components/order-lookup"

type NavbarProps = {
  brandName?: string
  logoUrl?: string
}

export function Navbar({ brandName, logoUrl }: NavbarProps = {}) {
  const [name, setName] = useState(brandName || "GeekFaka")
  const [logo, setLogo] = useState(logoUrl || "")

  useEffect(() => {
    if (brandName) {
      setName(brandName)
      setLogo(logoUrl || "")
      return
    }

    fetch("/api/config/site")
      .then((res) => res.json())
      .then((data) => {
        if (data.brandName) setName(data.brandName)
        if (data.logoUrl) setLogo(data.logoUrl)
      })
      .catch(console.error)
  }, [brandName, logoUrl])

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center max-w-6xl mx-auto px-4">
        <div className="mr-4 flex items-center">
          <Link href="/" className="mr-4 sm:mr-6 flex items-center space-x-2">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt={name} className="h-6 w-6 object-contain" />
            ) : (
              <ShoppingBag className="h-6 w-6 text-primary" />
            )}
            <span className="font-bold inline-block text-sm sm:text-base">
              {name}
            </span>
          </Link>
          <nav className="flex items-center space-x-3 sm:space-x-6 text-xs sm:text-sm font-medium">
            <Link href="/" className="transition-colors hover:text-foreground/80 text-foreground">
              首页
            </Link>
            <Link href="/pages" className="transition-colors hover:text-foreground/80 text-muted-foreground">
              帮助中心
            </Link>
          </nav>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-2">
          <nav className="flex items-center">
            <OrderLookup />
          </nav>
        </div>
      </div>
    </header>
  )
}
