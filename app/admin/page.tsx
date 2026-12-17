import { requireAdmin } from "@/lib/admin";
import { signOut } from "./login/actions";
import Link from "next/link";
import { db } from "@/lib/db"

export default async function AdminHome() {
  const email = await requireAdmin();
  const newConsultations = await db.consultation.count({ where: { status: "NEW" } });
  const awaitingOrders = await db.order.count({ where: { status: "AWAITING_PAYMENT" } });
  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-foreground">Kijani Admin</h1>
          <form action={signOut}>
            <button className="text-sm text-muted-foreground hover:text-foreground">
              Sign out ({email})
            </button>
          </form>
        </div>
           <nav className="grid sm:grid-cols-2 gap-4">
            <Link href="/admin/hero" className="block bg-card border border-border rounded-2xl p-6 hover:shadow-md transition">
              <h2 className="font-semibold text-foreground">Hero slides</h2>
              <p className="text-sm text-muted-foreground mt-1">Homepage banner images and text.</p>
            </Link>
            <Link href="/admin/categories" className="block bg-card border border-border rounded-2xl p-6 hover:shadow-md transition">
              <h2 className="font-semibold text-foreground">Categories</h2>
              <p className="text-sm text-muted-foreground mt-1">Departments and subcategories.</p>
            </Link>
            <Link href="/admin/products" className="block bg-card border border-border rounded-2xl p-6 hover:shadow-md transition">
              <h2 className="font-semibold text-foreground">Products</h2>
              <p className="text-sm text-muted-foreground mt-1">Product catalogue with variants, images and tags.</p>
            </Link>
            <Link href="/admin/tags" className="block bg-card border border-border rounded-2xl p-6 hover:shadow-md transition">
              <h2 className="font-semibold text-foreground">Tags</h2>
              <p className="text-sm text-muted-foreground mt-1">Skin types, hair types and concerns.</p>
            </Link>
            <Link href="/admin/articles" className="block bg-card border border-border rounded-2xl p-6 hover:shadow-md transition">
              <h2 className="font-semibold text-foreground">Articles</h2>
              <p className="text-sm text-muted-foreground mt-1">Advice articles shown on the homepage and About page.</p>
            </Link>
            <Link href="/admin/consultations" className="block bg-card border border-border rounded-2xl p-6 hover:shadow-md transition">
              <h2 className="font-semibold text-foreground">
                Consultations
                {newConsultations > 0 && (
                  <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                    {newConsultations} new
                  </span>
                )}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">Skin analysis booking requests.</p>
            </Link>            <Link href="/admin/orders" className="block bg-card border border-border rounded-2xl p-6 hover:shadow-md transition">
              <h2 className="font-semibold text-foreground">
                Orders
                {awaitingOrders > 0 && (
                  <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                    {awaitingOrders} awaiting payment
                  </span>
                )}
              </h2>
              <p className="text-sm text-muted-foreground mt-1">Customer orders, payments and stock.</p>
            </Link>
          </nav>
      </div>
    </main>
  );
}