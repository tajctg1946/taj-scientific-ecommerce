import React, { useEffect, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import api from '../../services/api';
import { formatDateTime } from '../../utils/format';

interface ActivityLogItem {
  _id: string;
  adminEmail: string;
  action: string;
  entityType: string;
  summary: string;
  ipAddress?: string;
  createdAt: string;
}

export const AdminActivityLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLogItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get('/admin/activity-logs', { params: { limit: 60 } });
        setLogs(data.logs || []);
      } catch {
        setLogs([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-brand-charcoal">Administrator Activity Logs</h1>
        <p className="mt-1 text-sm text-brand-slate">
          Audit trail of administrative actions across products, orders, payments, customers, and settings.
        </p>
      </div>

      <div className="card-surface overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-brand-slate">Loading audit logs...</div>
        ) : logs.length === 0 ? (
          <div className="p-10 text-center">
            <ClipboardList className="mx-auto h-9 w-9 text-brand-slate/60" />
            <p className="mt-2 text-sm text-brand-slate">No administrative operations logged yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-brand-slate-light bg-brand-surface text-brand-slate">
                <tr>
                  <th className="px-4 py-3 font-semibold">Timestamp</th>
                  <th className="px-4 py-3 font-semibold">Administrator</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                  <th className="px-4 py-3 font-semibold">Entity</th>
                  <th className="px-4 py-3 font-semibold">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-slate-light/60">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-brand-surface/50">
                    <td className="px-4 py-3 whitespace-nowrap text-brand-slate tabular-nums">
                      {formatDateTime(log.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-medium text-brand-charcoal">{log.adminEmail}</td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-brand-primary-tint px-2 py-0.5 font-mono text-[11px] font-semibold text-brand-primary">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-brand-slate">{log.entityType}</td>
                    <td className="px-4 py-3 text-brand-body">{log.summary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
