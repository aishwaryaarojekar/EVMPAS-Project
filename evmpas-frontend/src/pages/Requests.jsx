import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import api from "../api/client";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import Badge from "../components/Badge";

const EMPTY = {
  employeeId: "", department: "", itemName: "", quantity: 1,
  estimatedCost: "", priority: "MEDIUM", status: "PENDING",
};

export default function Requests() {
  const [requests, setRequests] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = () => Promise.all([api.get("/request"), api.get("/users")])
    .then(([r, u]) => { setRequests(r.data); setEmployees(u.data); })
    .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (r) => {
    setEditing(r);
    setForm({
      employeeId: r.employee?.id || "", department: r.department, itemName: r.itemName,
      quantity: r.quantity, estimatedCost: r.estimatedCost, priority: r.priority, status: r.status,
    });
    setModalOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, quantity: Number(form.quantity), estimatedCost: Number(form.estimatedCost) };
      if (editing) await api.put(`/request/${editing.id}`, payload);
      else await api.post("/request", payload);
      setModalOpen(false);
      load();
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete this purchase request?")) return;
    await api.delete(`/request/${id}`);
    load();
  };

  const fmt = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

  return (
    <Layout>
      <div className="card">
        <div className="card-header">
          <h3>All Purchase Requests ({requests.length})</h3>
          <button className="btn btn-primary btn-sm" onClick={openNew}><Plus size={15} /> New Request</button>
        </div>
        <div className="table-wrap">
          {loading ? <div className="empty-state">Loading…</div> : requests.length === 0 ? (
            <div className="empty-state">No purchase requests yet.</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Item</th><th>Employee</th><th>Department</th><th>Qty</th>
                  <th>Est. Cost</th><th>Priority</th><th>Status</th><th></th>
                </tr>
              </thead>
              <tbody>
                {requests.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{r.itemName}</td>
                    <td>{r.employee?.name || "—"}</td>
                    <td className="text-muted">{r.department}</td>
                    <td>{r.quantity}</td>
                    <td>{fmt(r.estimatedCost)}</td>
                    <td><Badge value={r.priority} /></td>
                    <td><Badge value={r.status} /></td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-outline btn-icon btn-sm" onClick={() => openEdit(r)}><Pencil size={14} /></button>
                        <button className="btn btn-danger-ghost btn-icon btn-sm" onClick={() => remove(r.id)}><Trash2 size={14} /></button>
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
          title={editing ? "Edit Purchase Request" : "New Purchase Request"}
          onClose={() => setModalOpen(false)}
          footer={
            <>
              <button className="btn btn-outline" onClick={() => setModalOpen(false)}>Cancel</button>
              <button className="btn btn-primary" form="req-form" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
            </>
          }
        >
          <form id="req-form" onSubmit={save}>
            <div className="form-group">
              <label>Item Name</label>
              <input className="form-control" required value={form.itemName}
                onChange={(e) => setForm({ ...form, itemName: e.target.value })} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Employee</label>
                <select className="form-control" value={form.employeeId}
                  onChange={(e) => setForm({ ...form, employeeId: e.target.value })}>
                  <option value="">Select…</option>
                  {employees.map((emp) => <option key={emp.id} value={emp.id}>{emp.name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Department</label>
                <input className="form-control" value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Quantity</label>
                <input className="form-control" type="number" min="1" required value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
              </div>
              <div className="form-group">
                <label>Estimated Cost (₹)</label>
                <input className="form-control" type="number" min="0" required value={form.estimatedCost}
                  onChange={(e) => setForm({ ...form, estimatedCost: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Priority</label>
                <select className="form-control" value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select className="form-control" value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  <option value="PENDING">Pending</option>
                  <option value="MANAGER_APPROVED">Manager Approved</option>
                  <option value="REJECTED">Rejected</option>
                  <option value="PROCUREMENT_REVIEW">Procurement Review</option>
                  <option value="CONVERTED_TO_PO">Converted to PO</option>
                </select>
              </div>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
