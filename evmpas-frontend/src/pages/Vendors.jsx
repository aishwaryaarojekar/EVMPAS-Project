import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Star } from "lucide-react";
import api from "../api/client";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import Badge from "../components/Badge";

const EMPTY = { companyName: "", gstNumber: "", contactPerson: "", email: "", phone: "", vendorRating: 3, status: "PENDING" };

export default function Vendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () => api.get("/vendors").then((r) => setVendors(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (v) => { setEditing(v); setForm({ ...v }); setModalOpen(true); };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, vendorRating: Number(form.vendorRating) };
      if (editing) await api.put(`/vendors/${editing.id}`, payload);
      else await api.post("/vendors", payload);
      setModalOpen(false);
      load();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete this vendor?")) return;
    await api.delete(`/vendors/${id}`);
    load();
  };

  return (
    <Layout>
      <div className="card">
        <div className="card-header">
          <h3>All Vendors ({vendors.length})</h3>
          <button className="btn btn-primary btn-sm" onClick={openNew}><Plus size={15} /> Add Vendor</button>
        </div>
        <div className="table-wrap">
          {loading ? <div className="empty-state">Loading…</div> : vendors.length === 0 ? (
            <div className="empty-state">No vendors yet. Add your first vendor.</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Company</th><th>GST No.</th><th>Contact</th><th>Rating</th><th>Status</th><th></th>
                </tr>
              </thead>
              <tbody>
                {vendors.map((v) => (
                  <tr key={v.id}>
                    <td style={{ fontWeight: 600 }}>{v.companyName}</td>
                    <td className="text-muted">{v.gstNumber}</td>
                    <td>
                      <div>{v.contactPerson}</div>
                      <div className="text-muted" style={{ fontSize: 11.5 }}>{v.email}</div>
                    </td>
                    <td>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                        <Star size={13} fill="#d97706" color="#d97706" /> {v.vendorRating?.toFixed(1)}
                      </span>
                    </td>
                    <td><Badge value={v.status} /></td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-outline btn-icon btn-sm" onClick={() => openEdit(v)}><Pencil size={14} /></button>
                        <button className="btn btn-danger-ghost btn-icon btn-sm" onClick={() => remove(v.id)}><Trash2 size={14} /></button>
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
          title={editing ? "Edit Vendor" : "Add Vendor"}
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" form="vendor-form" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
            </>
          }
        >
          <form id="vendor-form" onSubmit={save}>
            <div className="form-group">
              <label>Company Name</label>
              <input className="form-control" required value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>GST Number</label>
                <input className="form-control" required value={form.gstNumber}
                  onChange={(e) => setForm({ ...form, gstNumber: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Contact Person</label>
                <input className="form-control" value={form.contactPerson}
                  onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Email</label>
                <input className="form-control" type="email" value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input className="form-control" value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Vendor Rating (0-5)</label>
                <input className="form-control" type="number" min="0" max="5" step="0.1" value={form.vendorRating}
                  onChange={(e) => setForm({ ...form, vendorRating: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select className="form-control" value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="PENDING">Pending</option>
                  <option value="APPROVED">Approved</option>
                  <option value="BLACKLISTED">Blacklisted</option>
                </select>
              </div>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
