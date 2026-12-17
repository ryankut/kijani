'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/header'
import Footer from '@/components/footer'
import { formatKes } from '@/lib/format'
import { getCartLines } from '@/app/cart-actions'
import { createOrder } from './actions'
import { clearCart, useCart } from '@/lib/cart-store'
import { FULFILMENT_OPTIONS, type PricedLine } from '@/lib/orders'

const field = 'w-full px-4 py-3 bg-muted rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-primary'
const label = 'block text-sm font-medium text-foreground mb-1'

export default function CheckoutPage() {
  const router = useRouter()
  const { items } = useCart()
  const [lines, setLines] = useState<PricedLine[] | null>(null)
  const [pending, setPending] = useState(false)
  const [redirecting, setRedirecting] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    fulfilment: 'PICKUP_NAIROBI',
    address: '',
    note: '',
    website: '',
  })
  const idsKey = items.map((i) => i.variantId).sort().join(',')

  useEffect(() => {
    if (!idsKey) {
      setLines([])
      return
    }
    let cancelled = false
    getCartLines(idsKey.split(',').map((variantId) => ({ variantId, quantity: 1 })))
      .then((r) => {
        if (!cancelled) setLines(r)
      })
      .catch(() => {
        if (!cancelled) setError('We could not load your cart. Please refresh the page.')
      })
    return () => {
      cancelled = true
    }
  }, [idsKey])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const rows = (lines ?? [])
    .map((l) => ({ ...l, qty: items.find((i) => i.variantId === l.variantId)?.quantity ?? 0 }))
    .filter((r) => r.qty > 0)
  const hasProblem = rows.some((r) => !r.available || r.qty > r.stock)
  const subtotal = rows.reduce((n, r) => n + r.unitPrice * r.qty, 0)
  const isDelivery = form.fulfilment === 'DELIVERY'

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (pending || hasProblem) return
    setPending(true)
    setError('')
    try {
      const result = await createOrder({ items, ...form })
      if (result.ok) {
        setRedirecting(true)
        clearCart()
        router.push(`/order/${result.orderNumber}?t=${result.token}`)
      } else {
        setError(result.error)
      }
    } catch {
      setError('Something went wrong. Please try again or contact us on WhatsApp.')
    } finally {
      setPending(false)
    }
  }

  if (redirecting) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <p className="text-center text-muted-foreground py-24">Placing your order…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-6xl mx-auto px-4 py-10">
        <h1 className="text-3xl md:text-4xl font-bold mb-8 text-foreground">Checkout</h1>

        {items.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-muted-foreground mb-6">Your cart is empty.</p>
            <Link href="/shop" className="inline-block bg-primary text-primary-foreground px-8 py-3 rounded-full font-semibold">
              Continue shopping
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <form onSubmit={handleSubmit} className="lg:col-span-2 bg-card rounded-2xl p-6 space-y-5">
              {error && <p className="text-sm text-destructive">{error}</p>}
              {hasProblem && (
                <p className="text-sm text-destructive">
                  Some items are unavailable or low in stock.{' '}
                  <Link href="/cart" className="underline">
                    Update your cart
                  </Link>
                  .
                </p>
              )}

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className={label} htmlFor="name">Full name *</label>
                  <input id="name" required name="name" value={form.name} onChange={handleChange} maxLength={100} className={field} />
                </div>
                <div>
                  <label className={label} htmlFor="phone">Phone (WhatsApp) *</label>
                  <input id="phone" required name="phone" value={form.phone} onChange={handleChange} maxLength={30} className={field} placeholder="07XX XXX XXX" />
                </div>
                <div className="md:col-span-2">
                  <label className={label} htmlFor="email">Email (optional)</label>
                  <input id="email" type="email" name="email" value={form.email} onChange={handleChange} maxLength={120} className={field} />
                </div>
              </div>

              <div>
                <p className={label}>How would you like to receive your order? *</p>
                <div className="space-y-2">
                  {FULFILMENT_OPTIONS.map((o) => (
                    <label key={o.value} className="flex items-start gap-3 p-4 border border-border rounded-lg cursor-pointer hover:bg-muted">
                      <input
                        type="radio"
                        name="fulfilment"
                        value={o.value}
                        checked={form.fulfilment === o.value}
                        onChange={(e) => setForm({ ...form, fulfilment: e.target.value })}
                        className="mt-1"
                      />
                      <span>
                        <span className="block font-semibold text-foreground">{o.label}</span>
                        <span className="block text-sm text-muted-foreground">{o.detail}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {isDelivery && (
                <div>
                  <label className={label} htmlFor="address">Delivery address *</label>
                  <textarea id="address" required name="address" value={form.address} onChange={handleChange} rows={3} maxLength={300} className={field} placeholder="Area, street, building, landmark" />
                </div>
              )}

              <div>
                <label className={label} htmlFor="note">Note (optional)</label>
                <textarea id="note" name="note" value={form.note} onChange={handleChange} rows={2} maxLength={500} className={field} />
              </div>

              {/* Bot trap: hidden from people */}
              <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
                <label>
                  Website
                  <input tabIndex={-1} autoComplete="off" name="website" value={form.website} onChange={handleChange} />
                </label>
              </div>

              <button
                type="submit"
                disabled={pending || hasProblem || lines === null}
                className="w-full bg-primary text-primary-foreground py-3 rounded-full font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {pending ? 'Placing order…' : 'Place order'}
              </button>
              <p className="text-xs text-muted-foreground text-center">
                You pay by M-Pesa after placing your order. The next page shows how.
              </p>
            </form>

            <div className="bg-card rounded-2xl p-6 shadow-md h-fit lg:sticky lg:top-24">
              <h2 className="font-bold text-foreground mb-4">Order summary</h2>
              {lines === null ? (
                <p className="text-sm text-muted-foreground">Loading…</p>
              ) : (
                <div className="space-y-3 mb-6">
                  {rows.map((r) => (
                    <div key={r.variantId} className="flex justify-between gap-3 text-sm text-muted-foreground">
                      <span>
                        {r.productName}
                        {r.size ? ` (${r.size})` : ''} × {r.qty}
                      </span>
                      <span>{r.available ? formatKes(r.unitPrice * r.qty) : '—'}</span>
                    </div>
                  ))}
                </div>
              )}
              <div className="border-t border-border pt-4 flex justify-between font-bold text-foreground">
                <span>Subtotal</span>
                <span className="text-primary">{formatKes(subtotal)}</span>
              </div>
              {isDelivery && <p className="text-xs text-muted-foreground mt-3">Delivery fee is confirmed on WhatsApp before you pay.</p>}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}