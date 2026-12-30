import Image from 'next/image'
import { Calendar, Sparkles, Microscope, UserCheck, CheckCircle2 } from 'lucide-react'
import Header from '@/components/header'
import Footer from '@/components/footer'
import { ConsultBookingForm } from '@/components/consult-booking-form'

export const metadata = {
  title: 'Consult a Dermatologist - KIJANI',
  description: 'Book a skin analysis with a licensed dermatologist in Nairobi. Understand your skin — no guesswork.',
}

export default function ConsultDermatologist() {
  return (
    <main className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="relative w-full">
        <Image
          src="/kijani-dermatologist.png"
          alt="Kijani dermatologist consultation"
          width={1600}
          height={900}
          priority
          className="w-full h-auto block"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        <h1 className="sr-only">Consult a Dermatologist</h1>

        <div className="absolute inset-x-0 bottom-6 md:bottom-8 flex justify-center">
          <a
            href="#booking"
            className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-8 py-4 rounded-full font-semibold hover:opacity-90 transition shadow-lg"
          >
            <Calendar className="w-5 h-5" /> Book Your Consultation
          </a>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-foreground mb-12">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Book Your Slot', desc: 'Choose a date and time at our Nairobi clinic, or select a virtual consultation.' },
              { step: '02', title: 'Skin Analysis', desc: 'Our dermatologist uses a skin analysis device to assess hydration, pigmentation, pores, and more.' },
              { step: '03', title: 'Personalized Plan', desc: 'Walk away with a clear understanding of your skin and a product routine tailored to you.' },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="text-5xl font-bold text-primary/20 mb-4">{item.step}</div>
                <h3 className="text-xl font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Skin Analysis Machine / Education */}
      <section className="py-16 px-4 bg-muted/50">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium mb-4">
                <Microscope className="w-4 h-4" /> The Science
              </div>
              <h2 className="text-3xl font-bold text-foreground mb-4">
                Technology, Organic Processes, and Personalized Care!
              </h2>
              <p className="text-muted-foreground mb-6">
                We combine professional skin care expertise with advanced analysis technology to understand your skin like never before. Using our analysis machine, we generate a detailed report that guides us in recommending the organic products best suited to you.
                Together, we deliver personalized care that truly fits your skin's unique needs.
              </p>
              <ul className="space-y-3">
                {[
                  'Hydration levels and moisture retention',
                  'Pigmentation and sun damage',
                  'Pore size and sebum production',
                  'Fine lines, texture, and elasticity',
                  'Sensitivity and redness patterns',
                  'Acne and breakout tendencies',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
              <Image
                src="/skin-analysis-device.jpeg"
                alt="Skin analysis device used during Kijani consultations"
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Connect Options */}
      <section className="py-16 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-10 md:gap-0">
            {/* Connect Virtually */}
            <div className="md:pr-12 md:border-r md:border-border">
              <h2 className="text-lg font-bold tracking-widest uppercase text-primary mb-6">
                Connect Virtually
              </h2>
              <div className="flex flex-col sm:flex-row gap-6 items-start mb-8">
                <div className="relative w-full sm:w-56 aspect-[4/3] flex-shrink-0 overflow-hidden">
                  <Image
                    src="/online-dermatologist.png"
                    alt="Virtual dermatologist consultation"
                    fill
                    sizes="(min-width: 640px) 224px, 100vw"
                    className="object-cover"
                  />
                </div>
                <p className="text-foreground leading-relaxed">
                  Connect with a board-certified dermatologist about your skincare concerns right from the comfort of your home.
                </p>
              </div>
              <a
                href="#booking"
                className="inline-block text-primary font-semibold underline underline-offset-4 hover:opacity-80 transition"
              >
                Learn More
              </a>
            </div>

            {/* Connect In Person */}
            <div className="md:pl-12">
              <h2 className="text-lg font-bold tracking-widest uppercase text-primary mb-6">
                Connect In Person
              </h2>
              <div className="flex flex-col sm:flex-row gap-6 items-start mb-8">
                <div className="relative w-full sm:w-56 aspect-[4/3] flex-shrink-0 overflow-hidden">
                  <Image
                    src="/physical-dermatologist.png"
                    alt="In-person dermatologist consultation"
                    fill
                    sizes="(min-width: 640px) 224px, 100vw"
                    className="object-cover"
                  />
                </div>
                <p className="text-foreground leading-relaxed">
                  Make an in-person appointment for the most comprehensive assessment of your skin.
                </p>
              </div>
              <a
                href="#booking"
                className="inline-block text-primary font-semibold underline underline-offset-4 hover:opacity-80 transition"
              >
                Learn More
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Booking Form */}
      <section id="booking" className="py-16 px-4 bg-muted/50">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-foreground mb-3">Book Your Consultation</h2>
            <p className="text-muted-foreground">
              Fill in your details and we'll confirm your appointment within 24 hours.
            </p>
          </div>
          <ConsultBookingForm />
        </div>
      </section>

      {/* FAQ */}
      <section className="py-16 px-4">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-foreground mb-10">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {[
              { q: 'How long does a consultation take?', a: 'A typical consultation, including skin analysis and product recommendations, takes about 45 minutes.' },
              { q: 'Do I need to book in advance?', a: 'Yes, we recommend booking at least 2 days in advance so we can allocate a dermatologist and time slot.' },
              { q: 'Is the consultation free?', a: 'Consultation fees vary. Contact us via the booking form for current pricing and any ongoing promotions.' },
              { q: 'Can I consult virtually?', a: 'Yes. Select "Virtual" as your preferred location in the booking form, and we will send you a video call link.' },
            ].map((faq) => (
              <details key={faq.q} className="bg-card border border-border rounded-lg p-4 cursor-pointer group">
                <summary className="font-semibold text-foreground list-none flex justify-between items-center">
                  {faq.q}
                  <span className="text-primary group-open:rotate-45 transition-transform text-xl leading-none">+</span>
                </summary>
                <p className="text-muted-foreground mt-3 text-sm">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  )
}