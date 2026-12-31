// app/about/page.tsx
import Image from 'next/image'
import Link from 'next/link'
import { MapPin, MessageCircle, Phone, Calendar } from 'lucide-react'
import Header from '@/components/header'
import Footer from '@/components/footer'
import ArticlesSection from '@/components/store/articles-section'
import InstagramEmbeds from '@/components/instagram-embeds'
import { contact, stores } from '@/lib/site-content'

export const metadata = {
  title: 'About | Kijani',
  description:
    'Kijani creates organic, vegan, handmade skin and hair solutions born from acne and hair struggles — built to restore confidence.',
}

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main>
        {/* Section 1: Hero — short, full-bleed */}
        <section className="relative w-full h-[40vh] sm:h-[45vh] md:h-[50vh]">
          <Image
            src="/abouthero.png"
            alt="Kijani organic skin and hair care"
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

          <h1 className="sr-only">About Kijani</h1>

          <div className="absolute inset-x-0 bottom-4 md:bottom-6 flex justify-center">
            <a
              href="#story"
              className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-8 py-4 rounded-full font-semibold hover:opacity-90 transition shadow-lg"
            >
              <Calendar className="w-5 h-5" /> Learn More
            </a>
          </div>
        </section>

        {/* Section 2: Brand Story + Instagram Videos */}
        <section id="story" className="py-16 md:py-24 px-4">
          <div className="max-w-5xl mx-auto">
            <div className="max-w-3xl mx-auto text-center mb-12">
              <p className="text-primary font-semibold tracking-wide uppercase text-sm mb-3">
                ✨ Organic Skin &amp; Hair Solutions
              </p>
              <h2 className="text-3xl md:text-4xl font-bold mb-6">
                Born from acne &amp; hair struggles, created to restore confidence
              </h2>
              <div className="space-y-4 text-lg text-muted-foreground leading-relaxed">
                <p>
                  Kijani began with a simple frustration: too many products promised the world
                  while hiding harsh ingredients. After our own battles with acne and hair
                  concerns, we set out to build something better — formulas that are organic,
                  vegan, and handmade with care.
                </p>
                <p>
                  We care deeply about what you put on your skin. Every product is crafted to
                  nourish, protect, and restore, so you can feel confident in your own skin
                  and hair, naturally.
                </p>
              </div>
            </div>

            <div className="mb-8 text-center">
              <h3 className="text-2xl font-bold text-foreground">
                Follow our journey
              </h3>
            </div>

            <InstagramEmbeds />
          </div>
        </section>

        {/* Section 3: Find Us */}
        <section className="py-16 px-4 bg-muted/30">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-3">Find us</h2>
            <p className="text-center text-muted-foreground mb-10">
              Visit us or pick up your order at either shop.
            </p>

            <div className="grid md:grid-cols-2 gap-6">
              {stores.map((s) => (
                <div key={s.city} className="bg-card border border-border rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="w-5 h-5 text-primary" />
                    <h3 className="text-xl font-semibold">{s.city}</h3>
                  </div>
                  {s.lines.map((l) => (
                    <p key={l} className="text-muted-foreground">
                      {l}
                    </p>
                  ))}
                </div>
              ))}
            </div>

            <div className="flex flex-wrap justify-center gap-3 mt-8">
              <a
                href={contact.phoneHref}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-border bg-card hover:bg-muted transition font-medium"
              >
                <Phone className="w-4 h-4" /> Call {contact.phone}
              </a>
              <a
                href={contact.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary text-primary-foreground hover:opacity-90 transition font-medium"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp us
              </a>
            </div>
          </div>
        </section>

        {/* Section 4: Articles */}
        <ArticlesSection title="Skincare & haircare advice" />

        {/* Section 5: Ready CTA */}
        <section className="py-20 px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to find what works for you?
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Browse the range, or book a skin analysis and get a routine built for you.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/shop"
              className="px-8 py-3 rounded-full bg-primary text-primary-foreground font-semibold"
            >
              Shop all products
            </Link>
            <Link
              href="/consultdermatologist"
              className="px-8 py-3 rounded-full border border-border font-semibold hover:bg-muted transition"
            >
              Book a consultation
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}