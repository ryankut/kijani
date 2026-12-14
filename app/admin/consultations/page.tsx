import Link from "next/link";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/admin";
import { formatDate } from "@/lib/format";
import { deleteConsultation, setConsultationStatus } from "./actions";

const STATUSES = ["NEW", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;
type Status = (typeof STATUSES)[number];

const labels: Record<Status, string> = {
  NEW: "New",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

const btn = "px-3 py-1 rounded-full border border-border text-sm hover:bg-muted transition";

export default async function ConsultationsAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const { status } = await searchParams;
  const filter = STATUSES.find((s) => s === status);

  const [items, ...counts] = await Promise.all([
    db.consultation.findMany({
      where: filter ? { status: filter } : {},
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    ...STATUSES.map((s) => db.consultation.count({ where: { status: s } })),
  ]);

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-5xl mx-auto">
        <Link href="/admin" className="text-sm text-primary hover:underline">← Admin</Link>
        <h1 className="text-2xl font-bold text-foreground my-6">Consultation requests</h1>

        <div className="flex flex-wrap gap-2 mb-6">
          <Link
            href="/admin/consultations"
            className={`${btn} ${!filter ? "bg-primary text-primary-foreground" : ""}`}
          >
            All
          </Link>
          {STATUSES.map((s, i) => (
            <Link
              key={s}
              href={`/admin/consultations?status=${s}`}
              className={`${btn} ${filter === s ? "bg-primary text-primary-foreground" : ""}`}
            >
              {labels[s]} ({counts[i]})
            </Link>
          ))}
        </div>

        {items.length === 0 && <p className="text-muted-foreground">No requests here.</p>}

        <div className="space-y-3">
          {items.map((c) => {
            const message = `Hello ${c.name}, this is Kijani. We received your consultation request for ${c.preferredDate} at ${c.preferredTime}.`;
            return (
              <div key={c.id} className="bg-card border border-border rounded-2xl p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-foreground">{c.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatDate(new Date(`${c.preferredDate}T12:00:00`))} at {c.preferredTime} ·{" "}
                      {c.location === "NAIROBI" ? "Nairobi clinic" : "Virtual"}
                    </p>
                  </div>
                  <span className="text-xs rounded-full border border-border px-3 py-1">
                    {labels[c.status]} · sent {formatDate(c.createdAt)}
                  </span>
                </div>

                <div className="text-sm text-muted-foreground space-y-1">
                  <p>Phone: +{c.phone}{c.email ? ` · ${c.email}` : ""}</p>
                  {c.skinType && <p>Skin type: {c.skinType}</p>}
                  {c.concern && <p className="whitespace-pre-line">Concern: {c.concern}</p>}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a href={`tel:+${c.phone}`} className={btn}>Call</a>
                  <a
                    href={`https://wa.me/${c.phone}?text=${encodeURIComponent(message)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={btn}
                  >
                    WhatsApp
                  </a>
                  {STATUSES.filter((s) => s !== c.status).map((s) => (
                    <form key={s} action={setConsultationStatus.bind(null, c.id, s)}>
                      <button className={btn}>Mark {labels[s].toLowerCase()}</button>
                    </form>
                  ))}
                  <details className="relative">
                    <summary className={`${btn} cursor-pointer list-none`}>Delete</summary>
                    <form
                      action={deleteConsultation.bind(null, c.id)}
                      className="absolute right-0 mt-2 bg-card border border-border rounded-lg p-3 z-10 w-52"
                    >
                      <p className="text-xs text-muted-foreground mb-2">Delete this request?</p>
                      <button className="w-full bg-destructive text-white rounded-full py-1 text-sm">Yes, delete</button>
                    </form>
                  </details>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}