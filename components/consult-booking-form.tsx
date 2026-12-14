'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { createConsultation } from '@/app/consultdermatologist/actions'

const field = 'w-full px-4 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary'
const label = 'block text-sm font-medium text-foreground mb-1'

export function ConsultBookingForm() {
  const [submitted, setSubmitted] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    date: '',
    time: '',
    location: 'NAIROBI',
    concern: '',
    skinType: '',
    website: '',
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (pending) return
    setPending(true)
    setError('')
    try {
      const result = await createConsultation(form)
      if (result.ok) setSubmitted(true)
      else setError(result.error)
    } catch {
      setError('Something went wrong. Please try again or contact us on WhatsApp.')
    } finally {
      setPending(false)
    }
  }

  if (submitted) {
    return (
      <div className="bg-card border border-border rounded-lg p-8 text-center">
        <div className="text-primary text-5xl mb-4">&#10003;</div>
        <h3 className="text-xl font-semibold text-foreground mb-2">Booking Received!</h3>
        <p className="text-muted-foreground">
          Thank you, {form.name}. We'll contact you at {form.phone} within 24 hours to confirm your appointment.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="bg-card border border-border rounded-lg p-6 md:p-8 space-y-4">
      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className={label}>Full Name *</label>
          <input required name="name" value={form.name} onChange={handleChange} maxLength={100} className={field} />
        </div>
        <div>
          <label className={label}>Email (optional)</label>
          <input type="email" name="email" value={form.email} onChange={handleChange} maxLength={120} className={field} />
        </div>
        <div>
          <label className={label}>Phone (WhatsApp) *</label>
          <input required name="phone" value={form.phone} onChange={handleChange} maxLength={30} className={field} placeholder="07XX XXX XXX" />
        </div>
        <div>
          <label className={label}>Preferred Location *</label>
          <select name="location" value={form.location} onChange={handleChange} className={field}>
            <option value="NAIROBI">Nairobi Clinic</option>
            <option value="VIRTUAL">Virtual (Video Call)</option>
          </select>
        </div>
        <div>
          <label className={label}>Preferred Date *</label>
          <input required type="date" name="date" value={form.date} onChange={handleChange} className={field} />
        </div>
        <div>
          <label className={label}>Preferred Time *</label>
          <input required type="time" name="time" value={form.time} onChange={handleChange} className={field} />
        </div>
      </div>
      <div>
        <label className={label}>Skin Type (if known)</label>
        <select name="skinType" value={form.skinType} onChange={handleChange} className={field}>
          <option value="">I'm not sure</option>
          <option value="oily">Oily</option>
          <option value="dry">Dry</option>
          <option value="combination">Combination</option>
          <option value="sensitive">Sensitive</option>
          <option value="normal">Normal</option>
        </select>
      </div>
      <div>
        <label className={label}>Main Concern</label>
        <textarea name="concern" value={form.concern} onChange={handleChange} rows={3} maxLength={1000} className={field} placeholder="E.g. acne, pigmentation, dry skin, anti-aging..." />
      </div>

      {/* Bot trap: hidden from people */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" name="website" value={form.website} onChange={handleChange} />
        </label>
      </div>

      <Button type="submit" size="lg" className="w-full rounded-full" disabled={pending}>
        {pending ? 'Sending…' : 'Book Consultation'}
      </Button>
      <p className="text-xs text-muted-foreground text-center">
        By submitting, you agree to be contacted by Kijani regarding your appointment.
      </p>
    </form>
  )
}