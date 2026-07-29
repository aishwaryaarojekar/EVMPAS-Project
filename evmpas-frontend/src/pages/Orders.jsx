import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import api from "../api/client";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import Badge from "../components/Badge";

const EMPTY = { vendorId: "", purchaseRequestId: "", approvedAmount: "", deliveryDate: "", status: "CREATED" };

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () => Promise.all([api.get("/purchase-order"), api.get("/vendors"), api.get("/request")])
    .then(([o, v, r]) => { setOrders(o.data); setVendors(v.data); setRequests(r.data); })
    .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (o) => {
    setEditing(o);
    setForm({
      vendorId: o.vendor?.id || "", purchaseRequestId: o.purchaseRequest?.id || "",
      approvedAmount: o.approvedAmount, deliveryDate: o.deliveryDate, status: o.status,
    });
    setModalOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, approvedAmount: Number(form.approvedAmount) };
      if (!payload.purchaseRequestId) delete payload.purchaseRequestId;
      if (editing) await api.put(`/purchase-order/${editing.id}`, payload);
      else await api.post("/purchase-order", payload);
      setModalOpen(false);
      load();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete this purchase order?")) return;
    await api.delete(`/purchase-order/${id}`);
    load();
  };

  const fmt = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

  return (
    <Layout>
      <div className="card">
        <div className="card-header">
          <h3>All Purchase Orders ({orders.length})</h3>
          <button className="btn btn-primary btn-sm" onClick={openNew}><Plus size={15} /> New Order</button>
        </div>
        <div className="table-wrap">
          {loading ? <div className="empty-state">Loading…</div> : orders.length === 0 ? (
            <div className="empty-state">No purchase orders yet.</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>PO Number</th><th>Vendor</th><th>Approved Amount</th>
                  <th>Delivery Date</th><th>Status</th><th></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td style={{ fontWeight: 600 }}>{o.poNumber}</td>
                    <td>{o.vendor?.companyName || "—"}</td>
                    <td>{fmt(o.approvedAmount)}</td>
                    <td className="text-muted">{o.deliveryDate}</td>
                    <td><Badge value={o.status} /></td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-outline btn-icon btn-sm" onClick={() => openEdit(o)}><Pencil size={14} /></button>
                        <button className="btn btn-danger-ghost btn-icon btn-sm" onClick={() => remove(o.id)}><Trash2 size={14} /></button>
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
          title={editing ? "Edit Purchase Order" : "New Purchase Order"}
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" form="po-form" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
            </>
          }
        >
          <form id="po-form" onSubmit={save}>
            <div className="form-group">
              <label>Vendor</label>
              <select className="form-control" required value={form.vendorId}
                onChange={(e) => setForm({ ...form, vendorId: e.target.value })}>
                <option value="">Select vendor…</option>
                {vendors.map((v) => <option key={v.id} value={v.id}>{v.companyName}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Linked Purchase Request (optional)</label>
              <select className="form-control" value={form.purchaseRequestId}
                onChange={(e) => setForm({ ...form, purchaseRequestId: e.target.value })}>
                <option value="">None</option>
                {requests.map((r) => <option key={r.id} value={r.id}>{r.itemName}</option>)}
              </select>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Approved Amount (₹)</label>
                <input className="form-control" type="number" min="0" required value={form.approvedAmount}
                  onChange={(e) => setForm({ ...form, approvedAmount: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Delivery Date</label>
                <input className="form-control" type="date" value={form.deliveryDate || ""}
                  onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })} />
              </div>
            </div>
            <div className="form-group">
              <label>Status</label>
              <select className="form-control" value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="CREATED">Created</option>
                <option value="SENT_TO_VENDOR">Sent to Vendor</option>
                <option value="GOODS_RECEIVED">Goods Received</option>
                <option value="CLOSED">Closed</option>
                <option value="CANCELLED">Cancelled</option>
              </select>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
