import { useCallback, useEffect, useState } from 'react';
import { Archive, Edit2 } from 'lucide-react';
import {
  archiveMenuItem,
  createMenuItem,
  fetchAdminMenu,
  fetchCategories,
  toggleMenuAvailability,
  updateMenuItem,
} from '../../services/endpoints.js';
import { extractErrorMessage } from '../../services/api.js';
import { useAuth } from '../../features/auth/AuthContext.jsx';
import { formatCurrency } from '../../utils/format.js';
import { AlertBox, EmptyState, Spinner } from '../../components/UI.jsx';

const emptyForm = {
  name: '',
  description: '',
  price: '',
  categoryId: '',
  imageUrl: '',
  prepTimeMinutes: '',
  isAvailable: true,
};

export function MenuManagementPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'ADMIN';

  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      fetchAdminMenu(search ? { search } : {}),
      fetchCategories(),
    ])
      .then(([menuRes, catRes]) => {
        setItems(menuRes.items);
        setCategories(catRes.categories);
      })
      .catch((err) => setError(extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [search]);

  useEffect(() => {
    load();
  }, [load]);

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        categoryId: form.categoryId,
        imageUrl: form.imageUrl.trim(),
        prepTimeMinutes: form.prepTimeMinutes ? Number(form.prepTimeMinutes) : null,
        isAvailable: form.isAvailable,
      };

      if (editingId) {
        await updateMenuItem(editingId, payload);
        setNotice('Menu item updated.');
      } else {
        await createMenuItem(payload);
        setNotice('Menu item created.');
      }
      resetForm();
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleToggle = async (item) => {
    setError('');
    try {
      await toggleMenuAvailability(item._id, !item.isAvailable);
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  const handleArchive = async (item) => {
    if (!window.confirm(`Archive "${item.name}"? It will be hidden from the public menu.`)) return;
    setError('');
    try {
      await archiveMenuItem(item._id);
      setNotice(`Archived "${item.name}".`);
      load();
    } catch (err) {
      setError(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-stone-900">Menu Management</h1>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search menu items..."
          className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm"
        />
      </div>

      {error && <AlertBox message={error} />}
      {notice && <AlertBox type="success" message={notice} />}

      {isAdmin && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-stone-200 p-4 space-y-3">
          <h2 className="text-sm font-semibold text-stone-800">
            {editingId ? 'Edit Menu Item' : 'Add Menu Item'}
          </h2>
          <div className="grid sm:grid-cols-3 gap-3">
            <input
              required
              minLength={2}
              placeholder="Item name *"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
            />
            <input
              required
              type="number"
              step="0.01"
              min="0.01"
              placeholder="Price *"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
            />
            <select
              required
              value={form.categoryId}
              onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
              className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
            >
              <option value="">Select category *</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              placeholder="Image URL (optional)"
              value={form.imageUrl}
              onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
              className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
            />
            <input
              placeholder="Short description"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm sm:col-span-2"
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs text-stone-700">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) => setForm((f) => ({ ...f, isAvailable: e.target.checked }))}
                className="accent-amber-600"
              />
              Available for ordering
            </label>
            <div className="flex gap-2">
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="rounded-lg bg-amber-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
              >
                {editingId ? 'Save Changes' : 'Create Item'}
              </button>
            </div>
          </div>
        </form>
      )}

      {loading ? (
        <Spinner />
      ) : items.length === 0 ? (
        <EmptyState title="No menu items found" description="Add categories and menu items above." />
      ) : (
        <div className="bg-white rounded-xl border border-stone-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 text-xs text-stone-500 text-left">
              <tr>
                <th className="px-4 py-2.5">Item</th>
                <th className="px-4 py-2.5">Category</th>
                <th className="px-4 py-2.5">Price</th>
                <th className="px-4 py-2.5">Availability</th>
                {isAdmin && <th className="px-4 py-2.5 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {items.map((item) => (
                <tr key={item._id}>
                  <td className="px-4 py-2.5 font-medium text-stone-900">{item.name}</td>
                  <td className="px-4 py-2.5 text-stone-600">{item.category?.name || '—'}</td>
                  <td className="px-4 py-2.5 font-medium">{formatCurrency(item.price)}</td>
                  <td className="px-4 py-2.5">
                    <button
                      onClick={() => handleToggle(item)}
                      className={`text-xs font-medium px-2.5 py-1 rounded-full border ${
                        item.isAvailable
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                      }`}
                    >
                      {item.isAvailable ? 'Available' : 'Unavailable'}
                    </button>
                  </td>
                  {isAdmin && (
                    <td className="px-4 py-2.5 text-right space-x-1">
                      <button
                        onClick={() => {
                          setEditingId(item._id);
                          setForm({
                            name: item.name,
                            description: item.description || '',
                            price: item.price,
                            categoryId: item.category?._id || '',
                            imageUrl: item.imageUrl || '',
                            prepTimeMinutes: item.prepTimeMinutes || '',
                            isAvailable: item.isAvailable,
                          });
                        }}
                        className="p-1.5 rounded hover:bg-stone-100 text-stone-600"
                        title="Edit"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleArchive(item)}
                        className="p-1.5 rounded hover:bg-rose-50 text-rose-600"
                        title="Archive"
                      >
                        <Archive className="w-4 h-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
