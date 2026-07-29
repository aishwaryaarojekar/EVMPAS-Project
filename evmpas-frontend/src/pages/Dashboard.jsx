import { useEffect, useState } from "react";
import {
  Building2, ClipboardList, FileText, Receipt, Clock, CheckCircle2, IndianRupee, AlertCircle,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import api from "../api/client";
import Layout from "../components/Layout";

const COLORS = ["#4f46e5", "#0ea5a2", "#d97706", "#dc2626", "#2563eb", "#16a34a"];

function formatINR(n) {
  if (n == null) return "₹0";
  return "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

export default function Dashboard() {
  const [kpis, setKpis] = useState(null);
  const [requests, setRequests] = useState([]);
  const [orders, setOrders] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get("/dashboard/admin"),
      api.get("/request"),
      api.get("/purchase-order"),
      api.get("/vendors"),
    ])
      .then(([k, r, o, v]) => {
        setKpis(k.data);
        setRequests(r.data);
        setOrders(o.data);
        setVendors(v.data);
      })
      .finally(() => setLoading(false));
  }, []);

  const cards = kpis && [
    { label: "Total Vendors", value: kpis.totalVendors, icon: Building2, color: "#4f46e5", bg: "#eef2ff" },
    { label: "Active Vendors", value: kpis.activeVendors, icon: CheckCircle2, color: "#16a34a", bg: "#dcfce7" },
    { label: "Purchase Requests", value: kpis.purchaseRequests, icon: ClipboardList, color: "#0ea5a2", bg: "#ccfbf1" },
    { label: "Pending Approvals", value: kpis.pendingApprovals, icon: Clock, color: "#d97706", bg: "#fef3c7" },
    { label: "Purchase Orders", value: kpis.purchaseOrders, icon: FileText, color: "#2563eb", bg: "#dbeafe" },
    { label: "Completed Orders", value: kpis.completedOrders, icon: CheckCircle2, color: "#16a34a", bg: "#dcfce7" },
    { label: "Invoices Pending", value: kpis.invoicePending, icon: AlertCircle, color: "#dc2626", bg: "#fee2e2" },
    { label: "Monthly Procurement Cost", value: formatINR(kpis.monthlyProcurementCost), icon: IndianRupee, color: "#4338ca", bg: "#eef2ff" },
  ];

  const requestsByStatus = requests.reduce((acc, r) => {
    const key = r.status.replaceAll("_", " ");
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
  const statusChartData = Object.entries(requestsByStatus).map(([name, value]) => ({ name, value }));

  const spendByVendor = orders.reduce((acc, o) => {
    const name = o.vendor?.companyName || "Unassigned";
    acc[name] = (acc[name] || 0) + (o.approvedAmount || 0);
    return acc;
  }, {});
  const vendorChartData = Object.entries(spendByVendor).map(([name, amount]) => ({ name, amount }));

  return (
    <Layout>
      {loading ? (
        <div className="empty-state">Loading dashboard…</div>
      ) : (
        <>
          <div className="kpi-grid">
            {cards.map((c) => (
              <div className="kpi-card" key={c.label}>
                <div className="kpi-icon" style={{ background: c.bg, color: c.color }}>
                  <c.icon size={20} />
                </div>
                <div className="kpi-label">{c.label}</div>
                <div className="kpi-value">{c.value}</div>
              </div>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 20, marginBottom: 20 }}>
            <div className="card">
              <div className="card-header">
                <h3>Procurement Spend by Vendor</h3>
              </div>
              <div className="card-body" style={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={vendorChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#eef0f5" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-15} textAnchor="end" height={60} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip formatter={(v) => formatINR(v)} />
                    <Bar dataKey="amount" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h3>Requests by Status</h3>
              </div>
              <div className="card-body" style={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={statusChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={85} label>
                      {statusChartData.map((entry, i) => (
                        <Cell key={entry.name} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3>Top Rated Vendors</h3>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>Company</th><th>GST Number</th><th>Rating</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {[...vendors].sort((a, b) => b.vendorRating - a.vendorRating).slice(0, 5).map((v) => (
                    <tr key={v.id}>
                      <td style={{ fontWeight: 600 }}>{v.companyName}</td>
                      <td className="text-muted">{v.gstNumber}</td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div className="progress-bar" style={{ width: 70 }}>
                            <div className="progress-bar-fill" style={{ width: `${(v.vendorRating / 5) * 100}%` }} />
                          </div>
                          <span style={{ fontSize: 12.5 }}>{v.vendorRating?.toFixed(1)}</span>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${v.status === "APPROVED" ? "badge-success" : v.status === "PENDING" ? "badge-warning" : "badge-danger"}`}>
                          {v.status.toLowerCase()}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}
