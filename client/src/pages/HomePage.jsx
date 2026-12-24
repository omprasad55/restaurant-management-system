import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { QrCode, ShieldCheck, ArrowRight } from 'lucide-react';

export function HomePage() {
  const [token, setToken] = useState('');
  const navigate = useNavigate();

  const handleOpenMenu = (e) => {
    e.preventDefault();
    const cleaned = token.trim();
    if (!cleaned) return;
    navigate(`/menu/${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl border border-stone-200 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <QrCode className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-stone-900">TableBite</h1>
          <p className="text-sm text-stone-500">
            Scan your table QR code to browse the menu and place a dine-in order.
          </p>
        </div>

        <form onSubmit={handleOpenMenu} className="space-y-3">
          <label htmlFor="tableToken" className="block text-xs font-medium text-stone-600">
            Enter your table number token (for example, Table#1):
          </label>
          <div className="flex gap-2">
            <input
              id="tableToken"
              type="text"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Table#1"
              className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
            >
              Go <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>

        <div className="border-t border-stone-200 pt-4 text-center">
          <Link
            to="/admin/login"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-700 hover:text-amber-700"
          >
            <ShieldCheck className="w-4 h-4" />
            Admin / Staff Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
