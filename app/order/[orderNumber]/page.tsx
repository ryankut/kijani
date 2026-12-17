import { notFound } from "next/navigation";
import Header from "@/components/header";
import Footer from "@/components/footer";
import { db } from "@/lib/db";
import { formatDate, formatKes } from "@/lib/format";
import { contact, payment } from "@/lib/site-content";
import { FULFILMENT_OPTIONS, STATUS_LABELS, fulfilmentLabel } from "@/lib/orders";
import { tokenMatches } from "@/lib/order-server";
import { saveMpesaCode } from "../actions";

export const metadata = { title: "Your order | Kijani", robots: { index: false, follow: false } };

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ t?: string; error?: string }>;
}) {
  const { orderNumber } = await params;
  const { t, error } = await searchParams;
  if (!t) notFound();

  const order = await db.order.findUnique({
    where: { orderNumber: orderNumber.toUpperCase() },
    include: { items: true },
  });
  if (!order || !tokenMatches(order.accessToken, t)) notFound();

  const feePending = order.fulfilment === "DELIVERY" && order.deliveryFee === null;
  const total = order.subtotal + (order.deliveryFee ?? 0);
  const paybillReady = /^\d{5,7}$/.test(payment.paybill);
  const showPaybill = paybillReady || process.env.NODE_ENV !== "production";
  const detail = FULFILMENT_OPTIONS.find((o) => o.value === order.fulfilment)?.detail;

  const message = [
    `Hello Kijani, my order is ${order.orderNumber}.`,
    order.items.map((i) => `${i.quantity} x ${i.productName} (${i.variantSize})`).join("\n"),
    `Total: ${formatKes(total)}${feePending ? " (plus delivery fee)" : ""}`,
    order.mpesaCode ? `M-Pesa code: ${order.mpesaCode}` : "",
    `Name: ${order.name}`,
  ]
    .filter(Boolean)
    .join("\n");
  const waHref = `${contact.whatsappHref}?text=${encodeURIComponent(message)}`;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-10 space-y-6">
        <div>
          <p className="text-sm text-muted-foreground">Order placed {formatDate(order.createdAt)}</p>
          <h1 className="text-3xl font-bold text-foreground">{order.orderNumber}</h1>
          <span className="inline-block mt-2 text-sm rounded-full border border-border px-3 py-1">
            {STATUS_LABELS[order.status]}
          </span>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 space-y-3">
          {order.items.map((i) => (
            <div key={i.id} className="flex justify-between gap-3 text-sm">
              <span className="text-foreground">
                {i.productName} ({i.variantSize}) × {i.quantity}
              </span>
              <span className="text-muted-foreground">{formatKes(i.unitPrice * i.quantity)}</span>
            </div>
          ))}
          <div className="border-t border-border pt-3 text-sm space-y-1">
            <div className="flex justify-between"><span>Subtotal</span><span>{formatKes(order.subtotal)}</span></div>
            {order.fulfilment === "DELIVERY" && (
              <div className="flex justify-between">
                <span>Delivery</span>
                <span>{order.deliveryFee === null ? "To be confirmed" : formatKes(order.deliveryFee)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base">
              <span>Total</span>
              <span className="text-primary">{formatKes(total)}{feePending ? " + delivery" : ""}</span>
            </div>
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl p-6 text-sm space-y-1">
          <p className="font-semibold text-foreground">{fulfilmentLabel(order.fulfilment)}</p>
          {order.fulfilment === "DELIVERY" ? (
            <p className="text-muted-foreground whitespace-pre-line">{order.deliveryAddress}</p>
          ) : (
            <p className="text-muted-foreground">{detail}</p>
          )}
          <p className="text-muted-foreground">For: {order.name}</p>
        </div>

        {order.status === "AWAITING_PAYMENT" && (
          <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-foreground">Pay with M-Pesa</h2>

            {feePending ? (
              <p className="text-sm text-muted-foreground">
                We will confirm your delivery fee on WhatsApp. Please wait for the total before you pay.
              </p>
            ) : !showPaybill ? (
              <p className="text-sm text-muted-foreground">
                Message us on WhatsApp and we will send you the payment details for order {order.orderNumber}.
              </p>
            ) : (
              <>
                <ol className="list-decimal pl-5 text-sm text-muted-foreground space-y-1">
                  <li>Open M-Pesa and choose <strong>Lipa na M-Pesa</strong>, then <strong>Pay Bill</strong>.</li>
                  <li>Business number: <strong className="text-foreground">{payment.paybill}</strong></li>
                  <li>Account number: <strong className="text-foreground">{order.orderNumber}</strong></li>
                  <li>Amount: <strong className="text-foreground">{formatKes(total)}</strong></li>
                  <li>Enter your PIN, then type the M-Pesa code from the confirmation message below.</li>
                </ol>

                {error && <p className="text-sm text-destructive">{error}</p>}
                <form action={saveMpesaCode.bind(null, order.orderNumber, t)} className="flex gap-2">
                  <input
                    name="code"
                    required
                    maxLength={12}
                    defaultValue={order.mpesaCode ?? ""}
                    placeholder="M-Pesa code, e.g. QGH7XXXXXX"
                    className="flex-1 px-4 py-2 rounded-lg border border-border bg-background uppercase focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <button className="px-5 py-2 rounded-full border border-border hover:bg-muted font-medium">
                    {order.mpesaCode ? "Update" : "Save"}
                  </button>
                </form>
                {order.mpesaCode && <p className="text-xs text-muted-foreground">Code saved: {order.mpesaCode}</p>}
              </>
            )}

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center w-full bg-primary text-primary-foreground py-3 rounded-full font-semibold"
            >
              Send order on WhatsApp
            </a>
            <p className="text-xs text-muted-foreground">
              We confirm your payment on our side, then update this page. Keep this link to check your order.
            </p>
          </div>
        )}

        {order.status === "PAID" && (
          <p className="bg-card border border-border rounded-2xl p-6 text-sm text-foreground">
            Payment confirmed. Thank you! We will be in touch on WhatsApp about your {order.fulfilment === "DELIVERY" ? "delivery" : "pick-up"}.
          </p>
        )}
        {order.status === "COMPLETED" && (
          <p className="bg-card border border-border rounded-2xl p-6 text-sm text-foreground">This order is complete. Thank you for shopping with Kijani.</p>
        )}
        {order.status === "CANCELLED" && (
          <p className="bg-card border border-border rounded-2xl p-6 text-sm text-foreground">
            This order was cancelled. Contact us on WhatsApp if you have questions.
          </p>
        )}
      </main>
      <Footer />
    </div>
  );
}