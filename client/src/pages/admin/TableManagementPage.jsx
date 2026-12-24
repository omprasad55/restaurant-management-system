import { useEffect, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { RefreshCw, ExternalLink } from 'lucide-react';
import {
  createTable,
  fetchTables,
  regenerateTableQr,
  setTableActive,
} from '../../services/endpoints.js';
import { extractErrorMessage } from '../../services/api.js';
import { AlertBox, EmptyState, Spinner } from '../../components/UI.jsx';

export function TableManagementPage() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [latestQr, setLatestQr] = useState(null);
  const [form, setForm] = useState({ label: '', tableNumber: '' });

  const load = () => {
    setLoading(true);
    fetchTables()
      .then((res) => setTables(res.tables))
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const res = await createTable({
        label: form.label.trim(),
        tableNumber: Number(form.tableNumber),
      });
      setLatestQr({ label: res.table.label, qrUrl: res.qrUrl, qrToken: res.qrToken });
      setNotice(`Table created! Customers can enter ${res.qrToken} or scan the QR code.`);
      setForm({ label: '', tableNumber: '' });
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleRegenerate = async (table) => {
    if (
      !window.confirm(
        `Create a fresh QR for "${table.label}"? Its Table#${table.tableNumber} token stays the same, so copies of that token will continue working.`
      )
    ) {
      return;
    }
    setError('');
    try {
      const res = await regenerateTableQr(table._id);
      setLatestQr({ label: res.table.label, qrUrl: res.qrUrl, qrToken: res.qrToken });
      setNotice(`QR refreshed for ${res.table.label}. Its token is ${res.qrToken}; copies of that token remain valid.`);
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleToggleActive = async (table) => {
    setError('');
    try {
      await setTableActive(table._id, !table.isActive);
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleDownloadQr = () => {
    const canvas = document.getElementById('active-qr-canvas');
    if (!canvas || !latestQr) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${latestQr.label.replace(/\s+/g, '-').toLowerCase()}-qr.png`;
    a.click();
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-stone-900">Tables & QR Codes</h1>
      {error && <AlertBox message={error} />}
      {notice && <AlertBox type="success" message={notice} />}

      <form
        onSubmit={handleCreate}
        className="bg-white rounded-xl border border-stone-200 p-4 flex flex-wrap gap-3 items-end"
      >
        <div className="flex-1 min-w-[160px]">
          <label className="block text-xs font-medium text-stone-600 mb-1">Table Label *</label>
          <input
            required
            placeholder="e.g. Table 04"
            value={form.label}
            onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
            className="w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
          />
        </div>
        <div className="w-32">
          <label className="block text-xs font-medium text-stone-600 mb-1">Number *</label>
          <input
            required
            type="number"
            min={1}
            value={form.tableNumber}
            onChange={(e) => setForm((f) => ({ ...f, tableNumber: e.target.value }))}
            className="w-full rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-amber-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-amber-700"
        >
          Create Table
        </button>
      </form>

      {latestQr && (
        <div className="bg-white rounded-xl border border-amber-300 p-5 flex flex-col sm:flex-row items-center gap-5">
          <div className="p-3 bg-white border border-stone-200 rounded-xl shrink-0">
            <QRCodeCanvas id="active-qr-canvas" value={latestQr.qrUrl} size={148} />
          </div>
          <div className="space-y-2 flex-1 min-w-0 text-sm">
            <h2 className="font-bold text-stone-900">{latestQr.label} — QR Code</h2>
            <p className="text-xs text-stone-500">
              Customers can enter this readable table token instead of scanning:
            </p>
            <code className="inline-block bg-stone-100 rounded px-2 py-1 text-sm font-semibold">{latestQr.qrToken}</code>
            <code className="block bg-stone-100 rounded p-2 text-xs break-all">{latestQr.qrUrl}</code>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                onClick={handleDownloadQr}
                className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-800"
              >
                Download PNG
              </button>
              <a
                href={latestQr.qrUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium hover:bg-stone-50"
              >
                Open Menu <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <Spinner />
      ) : tables.length === 0 ? (
        <EmptyState title="No tables yet" description="Create your first table above to generate a QR code." />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {tables.map((t) => (
            <div key={t._id} className="bg-white rounded-xl border border-stone-200 p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold text-stone-900">{t.label}</h3>
                  <p className="text-xs text-stone-500">Table #{t.tableNumber}</p>
                </div>
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    t.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'
                  }`}
                >
                  {t.isActive ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleToggleActive(t)}
                  className="flex-1 rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-medium hover:bg-stone-50"
                >
                  {t.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <button
                  onClick={() => handleRegenerate(t)}
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-800 hover:bg-amber-100"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> New QR
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
