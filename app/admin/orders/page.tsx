import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { formatDate, formatKes } from "@/lib/format";
import { STATUS_LABELS, fulfilmentLabel } from "@/lib/orders";
import { cancelOrder, completeOrder, markPaid, setDeliveryFee } from "./actions";

const STATUSES = ["AWAITING_PAYMENT", "PAID", "COMPLETED", "CANCELLED"] as const;
const btn = "px-3 py-1 rounded-full border border-border text-sm hover:bg-muted transition";

export default async function OrdersAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; notice?: string }>;
}) {
  await requireAdmin();
  const { status, notice } = await searchParams;
  const filter = STATUSES.find((s) => s === status);

  const [orders, ...counts] = await Promise.all([
    db.order.findMany({
      where: filter ? { status: filter } : {},
      orderBy: { createdAt: "desc" },
      take: 200,
      include: { items: true },
    }),
    ...STATUSES.map((s) => db.order.count({ where: { status: s } })),
  ]);

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-5xl mx-auto">
        <Link href="/admin" className="text-sm text-primary hover:underline">← Admin</Link>
        <h1 className="text-2xl font-bold text-foreground my-6">Orders</h1>

        {notice && <p className="mb-4 rounded-lg border border-border bg-muted p-3 text-sm">{notice}</p>}

        <div className="flex flex-wrap gap-2 mb-6">
          <Link href="/admin/orders" className={`${btn} ${!filter ? "bg-primary text-primary-foreground" : ""}`}>All</Link>
          {STATUSES.map((s, i) => (
            <Link
              key={s}
              href={`/admin/orders?status=${s}`}
              className={`${btn} ${filter === s ? "bg-primary text-primary-foreground" : ""}`}
            >
              {STATUS_LABELS[s]} ({counts[i]})
            </Link>
          ))}
        </div>

        {orders.length === 0 && <p className="text-muted-foreground">No orders here.</p>}

        <div className="space-y-3">
          {orders.map((o) => {
            const total = o.subtotal + (o.deliveryFee ?? 0);
            const wa = `https://wa.me/${o.phone}?text=${encodeURIComponent(`Hello ${o.name}, this is Kijani about your order ${o.orderNumber}.`)}`;
            return (
              <div key={o.id} className="bg-card border border-border rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-foreground">{o.orderNumber} · {o.name}</p>
                    <p className="text-sm text-muted-foreground">
                      +{o.phone}{o.email ? ` · ${o.email}` : ""} · {fulfilmentLabel(o.fulfilment)}
                    </p>
                  </div>
                  <span className="text-xs rounded-full border border-border px-3 py-1">
                    {STATUS_LABELS[o.status]} · {formatDate(o.createdAt)}
                  </span>
                </div>

                <div className="text-sm text-muted-foreground space-y-1">
                  {o.items.map((i) => (
                    <p key={i.id}>{i.quantity} × {i.productName} ({i.variantSize}) · {formatKes(i.unitPrice * i.quantity)}</p>
                  ))}
                  {o.deliveryAddress && <p className="whitespace-pre-line">Deliver to: {o.deliveryAddress}</p>}
                  {o.note && <p>Note: {o.note}</p>}
                  <p className="text-foreground font-medium">
                    Subtotal {formatKes(o.subtotal)}
                    {o.fulfilment === "DELIVERY" && ` · Delivery ${o.deliveryFee === null ? "not set" : formatKes(o.deliveryFee)}`}
                    {" · "}Total {formatKes(total)}
                  </p>
                  <p className="text-foreground">
                    M-Pesa code: {o.mpesaCode ?? "not entered yet"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a href={`tel:+${o.phone}`} className={btn}>Call</a>
                  <a href={wa} target="_blank" rel="noopener noreferrer" className={btn}>WhatsApp</a>

                  {o.status === "AWAITING_PAYMENT" && (
                    <form action={markPaid.bind(null, o.id)}>
                      <button className={btn}>Mark paid</button>
                    </form>
                  )}
                  {o.status === "PAID" && (
                    <form action={completeOrder.bind(null, o.id)}>
                      <button className={btn}>Mark completed</button>
                    </form>
                  )}
                  {o.status !== "CANCELLED" && (
                    <details className="relative">
                      <summary className={`${btn} cursor-pointer list-none`}>Cancel</summary>
                      <form action={cancelOrder.bind(null, o.id)} className="absolute right-0 mt-2 bg-card border border-border rounded-lg p-3 z-10 w-56">
                        <p className="text-xs text-muted-foreground mb-2">Cancel this order? Any stock it took goes back.</p>
                        <button className="w-full bg-destructive text-white rounded-full py-1 text-sm">Yes, cancel</button>
                      </form>
                    </details>
                  )}
                </div>

                {o.fulfilment === "DELIVERY" && o.status === "AWAITING_PAYMENT" && (
                  <form action={setDeliveryFee.bind(null, o.id)} className="flex flex-wrap items-center gap-2">
                    <input
                      name="fee"
                      type="number"
                      min={0}
                      step={1}
                      defaultValue={o.deliveryFee ?? ""}
                      placeholder="Delivery fee (KES)"
                      className="px-3 py-1 rounded-lg border border-border bg-background text-sm w-48"
                    />
                    <button className={btn}>Set delivery fee</button>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}