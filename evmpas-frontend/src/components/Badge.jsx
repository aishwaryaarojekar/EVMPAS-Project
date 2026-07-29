const STATUS_MAP = {
  // Vendor
  APPROVED: "success",
  PENDING: "warning",
  BLACKLISTED: "danger",
  // Purchase Request
  MANAGER_APPROVED: "info",
  REJECTED: "danger",
  PROCUREMENT_REVIEW: "info",
  CONVERTED_TO_PO: "success",
  // Purchase Order
  CREATED: "neutral",
  SENT_TO_VENDOR: "info",
  GOODS_RECEIVED: "warning",
  CLOSED: "success",
  CANCELLED: "danger",
  // Invoice
  VERIFIED: "info",
  PAID: "success",
  // Priority
  LOW: "neutral",
  MEDIUM: "info",
  HIGH: "warning",
  URGENT: "danger",
};

export default function Badge({ value }) {
  if (!value) return <span className="badge badge-neutral">—</span>;
  const type = STATUS_MAP[value] || "neutral";
  const label = value.replaceAll("_", " ").toLowerCase();
  return <span className={`badge badge-${type}`}>{label}</span>;
}
