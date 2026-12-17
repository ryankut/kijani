'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import Header from '@/components/header'
import Footer from '@/components/footer'
import { formatKes } from '@/lib/format'
import { getCartLines } from '@/app/cart-actions'
import { removeFromCart, setCartQuantity, useCart } from '@/lib/cart-store'
import { MAX_QTY, type PricedLine } from '@/lib/orders'

export default function CartPage() {
  const { items } = useCart()
  const [lines, setLines] = useState<PricedLine[] | null>(null)
  const [failed, setFailed] = useState(false)
  const idsKey = items.map((i) => i.variantId).sort().join(',')

  useEffect(() => {
    if (!idsKey) {
      setLines([])
      return
    }
    let cancelled = false
    setFailed(false)
    getCartLines(idsKey.split(',').map((variantId) => ({ variantId, quantity: 1 })))
      .then((result) => {
        if (!cancelled) setLines(result)
      })
      .catch(() => {
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
    }
  }, [idsKey])

  // Keep quantities within the stock that is really available.
  useEffect(() => {
    if (!lines) return
    for (const l of lines) {
      const item = items.find((i) => i.variantId === l.variantId)
      if (item && l.available && item.quantity > l.stock) {
        setCartQuantity(l.variantId, Math.max(1, Math.min(l.stock, MAX_QTY)))
      }
    }
  }, [lines, items])

  const rows = (lines ?? [])
    .map((l) => ({ ...l, qty: items.find((i) => i.variantId === l.variantId)?.quantity ?? 0 }))
    .filter((r) => r.qty > 0)
  const hasProblem = rows.some((r) => !r.available)
  const subtotal = rows.filter((r) => r.available).reduce((n, r) => n + r.unitPrice * r.qty, 0)

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-10">
        <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-8">Your cart</h1>

        {failed && <p className="text-destructive">We could not load your cart. Please refresh the page.</p>}

        {!failed && items.length === 0 && (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-6">Your cart is empty.</p>
            <Link href="/shop" className="inline-block bg-primary text-primary-foreground px-8 py-3 rounded-full font-semibold">
              Continue shopping
            </Link>
          </div>
        )}

        {!failed && items.length > 0 && lines === null && <p className="text-muted-foreground">Loading your cart…</p>}

        {rows.length > 0 && (
          <div className="space-y-4">
            {rows.map((r) => {
              const max = Math.max(1, Math.min(r.stock, MAX_QTY))
              return (
                <div key={r.variantId} className="bg-card border border-border rounded-2xl p-4 flex gap-4">
                  <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                    {r.image && <Image src={r.image} alt="" fill sizes="80px" className="object-cover" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    {r.productSlug ? (
                      <Link href={`/product/${r.productSlug}`} className="font-semibold text-foreground hover:text-primary">
                        {r.productName}
                      </Link>
                    ) : (
                      <p className="font-semibold text-foreground">{r.productName}</p>
                    )}
                    {r.size && <p className="text-sm text-muted-foreground">Size: {r.size}</p>}
                    {r.available ? (
                      <p className="text-sm text-muted-foreground">{formatKes(r.unitPrice)} each</p>
                    ) : (
                      <p className="text-sm text-destructive">This item is no longer available. Please remove it.</p>
                    )}

                    <div className="flex items-center gap-3 mt-3">
                      {r.available && (
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setCartQuantity(r.variantId, Math.max(1, r.qty - 1))}
                            className="w-8 h-8 border border-border rounded-lg hover:bg-muted"
                            aria-label="Decrease quantity"
                          >
                            −
                          </button>
                          <span className="w-6 text-center font-semibold">{r.qty}</span>
                          <button
                            type="button"
                            onClick={() => setCartQuantity(r.variantId, Math.min(max, r.qty + 1))}
                            className="w-8 h-8 border border-border rounded-lg hover:bg-muted"
                            aria-label="Increase quantity"
                          >
                            +
                          </button>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => removeFromCart(r.variantId)}
                        className="text-sm text-muted-foreground hover:text-destructive underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                  {r.available && <p className="font-bold text-primary">{formatKes(r.unitPrice * r.qty)}</p>}
                </div>
              )
            })}

            <div className="bg-card border border-border rounded-2xl p-6 mt-6">
              <div className="flex justify-between text-lg font-bold text-foreground mb-1">
                <span>Subtotal</span>
                <span className="text-primary">{formatKes(subtotal)}</span>
              </div>
              <p className="text-sm text-muted-foreground mb-6">Delivery, if you choose it, is confirmed on WhatsApp.</p>
              {hasProblem ? (
                <p className="text-sm text-destructive">Remove the unavailable items to continue.</p>
              ) : (
                <Link href="/checkout" className="block text-center w-full bg-primary text-primary-foreground py-3 rounded-full font-semibold">
                  Proceed to checkout
                </Link>
              )}
            </div>
          </div>
        )}

        <p className="text-center text-sm text-muted-foreground mt-8">
          Already ordered?{' '}
          <Link href="/order" className="text-primary font-semibold hover:underline">
            Track your order
          </Link>
        </p>
      </main>

      <Footer />
    </div>
  )
}