import Header from "@/components/header";
import Footer from "@/components/footer";
import { findOrder } from "./actions";

export const metadata = { title: "Track your order | Kijani" };

const field =
  "w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary";

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 max-w-md w-full mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-foreground mb-2">Track your order</h1>
        <p className="text-muted-foreground mb-6">Enter your order number and the phone number you used.</p>
        <form action={findOrder} className="bg-card border border-border rounded-2xl p-6 space-y-4">
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div>
            <label htmlFor="orderNumber" className="block text-sm font-medium mb-1">Order number</label>
            <input id="orderNumber" name="orderNumber" required placeholder="KJ-ABC123" className={field} />
          </div>
          <div>
            <label htmlFor="phone" className="block text-sm font-medium mb-1">Phone number</label>
            <input id="phone" name="phone" required placeholder="07XX XXX XXX" className={field} />
          </div>
          <button className="w-full bg-primary text-primary-foreground py-3 rounded-full font-semibold">Find my order</button>
        </form>
      </main>
      <Footer />
    </div>
  );
}