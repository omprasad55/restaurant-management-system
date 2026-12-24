import { useEffect, useState } from 'react';
import { createStaff, fetchStaff, updateStaff } from '../../services/endpoints.js';
import { extractErrorMessage } from '../../services/api.js';
import { AlertBox, Spinner } from '../../components/UI.jsx';

export function StaffManagementPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'STAFF' });

  const load = () => {
    setLoading(true);
    fetchStaff()
      .then((res) => setUsers(res.users))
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
      await createStaff(form);
      setNotice('Staff account created.');
      setForm({ name: '', email: '', password: '', role: 'STAFF' });
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const toggleActive = async (u) => {
    setError('');
    try {
      await updateStaff(u._id, { isActive: !u.isActive });
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-stone-900">Staff Accounts</h1>
      {error && <AlertBox message={error} />}
      {notice && <AlertBox type="success" message={notice} />}

      <form
        onSubmit={handleCreate}
        className="bg-white rounded-xl border border-stone-200 p-4 grid sm:grid-cols-5 gap-2.5 items-end"
      >
        <input
          required
          minLength={2}
          placeholder="Full name *"
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
        />
        <input
          required
          type="email"
          placeholder="Email *"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
        />
        <input
          required
          type="password"
          minLength={8}
          placeholder="Password (8+ chars) *"
          value={form.password}
          onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
          className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
        />
        <select
          value={form.role}
          onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
          className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
        >
          <option value="STAFF">STAFF</option>
          <option value="ADMIN">ADMIN</option>
        </select>
        <button
          type="submit"
          className="rounded-lg bg-amber-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-amber-700"
        >
          Add User
        </button>
      </form>

      {loading ? (
        <Spinner />
      ) : (
        <div className="bg-white rounded-xl border border-stone-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 text-xs text-stone-500 text-left">
              <tr>
                <th className="px-4 py-2.5">Name</th>
                <th className="px-4 py-2.5">Email</th>
                <th className="px-4 py-2.5">Role</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-2.5 font-medium">{u.name}</td>
                  <td className="px-4 py-2.5 text-stone-600">{u.email}</td>
                  <td className="px-4 py-2.5 text-xs font-semibold">{u.role}</td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${
                        u.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-600'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button
                      onClick={() => toggleActive(u)}
                      className="rounded border border-stone-300 px-2.5 py-1 text-xs hover:bg-stone-50"
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
