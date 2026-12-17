export const MAX_QTY = 10;

export const FULFILMENT_OPTIONS = [
  { value: "PICKUP_NAIROBI", label: "Pick up in Nairobi", detail: "Platinum Plaza, Basement, Shop B08" },
  { value: "PICKUP_MOMBASA", label: "Pick up in Mombasa", detail: "Greenland Plaza, 4th Floor, F404" },
  { value: "DELIVERY", label: "Delivery", detail: "Fee confirmed on WhatsApp before you pay" },
] as const;

export type FulfilmentValue = (typeof FULFILMENT_OPTIONS)[number]["value"];

export function fulfilmentLabel(value: string) {
  return FULFILMENT_OPTIONS.find((o) => o.value === value)?.label ?? value;
}

export const STATUS_LABELS = {
  AWAITING_PAYMENT: "Awaiting payment",
  PAID: "Paid",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
} as const;

export type PricedLine = {
  variantId: string;
  productName: string;
  productSlug: string;
  size: string;
  unitPrice: number;
  quantity: number;
  stock: number;
  image: string | null;
  available: boolean;
};