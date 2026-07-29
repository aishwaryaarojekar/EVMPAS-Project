import { useEffect, useState } from "react";
import { ScrollText } from "lucide-react";
import api from "../api/client";
import Layout from "../components/Layout";

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/audit-logs").then((r) => setLogs(r.data)).finally(() => setLoading(false));
  }, []);

  const sorted = [...logs].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  return (
    <Layout>
      <div className="card">
        <div className="card-header">
          <h3>System Activity ({logs.length})</h3>
        </div>
        <div className="table-wrap">
          {loading ? <div className="empty-state">Loading…</div> : sorted.length === 0 ? (
            <div className="empty-state">No audit activity recorded yet.</div>
          ) : (
            <table>
              <thead>
                <tr><th>User</th><th>Module</th><th>Action</th><th>Timestamp</th></tr>
              </thead>
              <tbody>
                {sorted.map((log) => (
                  <tr key={log.id}>
                    <td style={{ fontWeight: 600 }}>{log.username}</td>
                    <td>
                      <span className="badge badge-info"><ScrollText size={11} /> {log.module}</span>
                    </td>
                    <td>{log.action}</td>
                    <td className="text-muted">{new Date(log.timestamp).toLocaleString("en-IN")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Layout>
  );
}
