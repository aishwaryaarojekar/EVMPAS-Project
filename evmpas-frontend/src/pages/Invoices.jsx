import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import api from "../api/client";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import Badge from "../components/Badge";

const EMPTY = { purchaseOrderId: "", amount: "", taxAmount: "", paymentStatus: "PENDING" };

export default function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () => Promise.all([api.get("/invoice"), api.get("/purchase-order")])
    .then(([i, o]) => { setInvoices(i.data); setOrders(o.data); })
    .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (inv) => {
    setEditing(inv);
    setForm({
      purchaseOrderId: inv.purchaseOrder?.id || "", amount: inv.amount,
      taxAmount: inv.taxAmount, paymentStatus: inv.paymentStatus,
    });
    setModalOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, amount: Number(form.amount), taxAmount: Number(form.taxAmount) };
      if (editing) await api.put(`/invoice/${editing.id}`, payload);
      else await api.post("/invoice", payload);
      setModalOpen(false);
      load();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete this invoice?")) return;
    await api.delete(`/invoice/${id}`);
    load();
  };

  const fmt = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

  return (
    <Layout>
      <div className="card">
        <div className="card-header">
          <h3>All Invoices ({invoices.length})</h3>
          <button className="btn btn-primary btn-sm" onClick={openNew}><Plus size={15} /> New Invoice</button>
        </div>
        <div className="table-wrap">
          {loading ? <div className="empty-state">Loading…</div> : invoices.length === 0 ? (
            <div className="empty-state">No invoices yet.</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Invoice No.</th><th>PO Number</th><th>Amount</th>
                  <th>Tax</th><th>Payment Status</th><th></th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td style={{ fontWeight: 600 }}>{inv.invoiceNumber}</td>
                    <td>{inv.purchaseOrder?.poNumber || "—"}</td>
                    <td>{fmt(inv.amount)}</td>
                    <td className="text-muted">{fmt(inv.taxAmount)}</td>
                    <td><Badge value={inv.paymentStatus} /></td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-outline btn-icon btn-sm" onClick={() => openEdit(inv)}><Pencil size={14} /></button>
                        <button className="btn btn-danger-ghost btn-icon btn-sm" onClick={() => remove(inv.id)}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modalOpen && (
        <Modal
          title={editing ? "Edit Invoice" : "New Invoice"}
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" form="inv-form" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
            </>
          }
        >
          <form id="inv-form" onSubmit={save}>
            <div className="form-group">
              <label>Purchase Order</label>
              <select className="form-control" required value={form.purchaseOrderId}
                onChange={(e) => setForm({ ...form, purchaseOrderId: e.target.value })}>
                <option value="">Select PO…</option>
                {orders.map((o) => <option key={o.id} value={o.id}>{o.poNumber} — {o.vendor?.companyName}</option>)}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Amount (₹)</label>
                <input className="form-control" type="number" min="0" required value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Tax Amount (₹)</label>
                <input className="form-control" type="number" min="0" value={form.taxAmount}
                  onChange={(e) => setForm({ ...form, taxAmount: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Payment Status</label>
              <select className="form-control" value={form.paymentStatus}
                onChange={(e) => setForm({ ...form, paymentStatus: e.target.value })}>
                <option value="PENDING">Pending</option>
                <option value="VERIFIED">Verified</option>
                <option value="PAID">Paid</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
