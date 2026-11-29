import Link from "next/link";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import Header from "@/components/header";
import Footer from "@/components/footer";
import ArticlesSection from "@/components/store/articles-section";
import { about, contact, stores } from "@/lib/site-content";

export const metadata = {
  title: "About | Kijani",
  description: about.heroText,
};

const departments = [
  { label: "Skincare", href: "/shop/skincare" },
  { label: "Haircare", href: "/shop/haircare" },
  { label: "Baby Products", href: "/shop/babyproducts" },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main>
        <section className="bg-primary text-primary-foreground py-20 md:py-28 px-4">
          <div className="max-w-5xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-4">{about.heroTitle}</h1>
            <p className="text-lg md:text-xl text-primary-foreground/90 max-w-2xl">{about.heroText}</p>
          </div>
        </section>

        <section className="py-16 md:py-24 px-4">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-8">{about.storyTitle}</h2>
            <div className="space-y-6">
              {about.story.map((p) => (
                <p key={p} className="text-lg text-muted-foreground leading-relaxed">
                  {p}
                </p>
              ))}
            </div>
            <div className="flex flex-wrap gap-3 mt-10">
              {departments.map((d) => (
                <Link
                  key={d.href}
                  href={d.href}
                  className="px-5 py-2 rounded-full border border-border hover:bg-muted transition font-medium"
                >
                  {d.label}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16 px-4 bg-muted/30">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-center mb-3">Find us</h2>
            <p className="text-center text-muted-foreground mb-10">Visit us or pick up your order at either shop.</p>

            <div className="grid md:grid-cols-2 gap-6">
              {stores.map((s) => (
                <div key={s.city} className="bg-card border border-border rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="w-5 h-5 text-primary" />
                    <h3 className="text-xl font-semibold">{s.city}</h3>
                  </div>
                  {s.lines.map((l) => (
                    <p key={l} className="text-muted-foreground">{l}</p>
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

        <ArticlesSection title="Skincare & haircare advice" />

        <section className="py-20 px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to find what works for you?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
            Browse the range, or book a skin analysis and get a routine built for you.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/shop" className="px-8 py-3 rounded-full bg-primary text-primary-foreground font-semibold">
              Shop all products
            </Link>
            <Link href="/consultdermatologist" className="px-8 py-3 rounded-full border border-border font-semibold hover:bg-muted transition">
              Book a consultation
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}