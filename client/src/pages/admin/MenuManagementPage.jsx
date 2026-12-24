import { useCallback, useEffect, useMemo, useState } from 'react';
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

  const menuGroups = useMemo(() => {
    const groups = new Map();
    for (const item of items) {
      const categoryId = item.category?._id || 'uncategorized';
      if (!groups.has(categoryId)) {
        groups.set(categoryId, {
          category: item.category || { _id: categoryId, name: 'Uncategorized', sortOrder: Number.MAX_SAFE_INTEGER },
          items: [],
        });
      }
      groups.get(categoryId).items.push(item);
    }

    return [...groups.values()].sort(
      (a, b) =>
        (a.category.sortOrder ?? Number.MAX_SAFE_INTEGER) -
          (b.category.sortOrder ?? Number.MAX_SAFE_INTEGER) ||
        a.category.name.localeCompare(b.category.name)
    );
  }, [items]);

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
          className="w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm sm:w-64"
        />
      </div>

      {error && <AlertBox message={error} />}
      {notice && <AlertBox type="success" message={notice} />}

      {isAdmin && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-stone-200 p-4 space-y-3"
        >
          <h2 className="text-sm font-semibold text-stone-800">
            {editingId ? 'Edit Menu Item' : 'Add Menu Item'}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <input
              required
              minLength={2}
              placeholder="Item name *"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full min-w-0 rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
            />
            <input
              required
              type="number"
              step="0.01"
              min="0.01"
              placeholder="Price *"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              className="w-full min-w-0 rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
            />
            <select
              required
              value={form.categoryId}
              onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
              className="w-full min-w-0 rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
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
              className="w-full min-w-0 rounded-lg border border-stone-300 px-3 py-1.5 text-sm"
            />
            <input
              placeholder="Short description"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full min-w-0 rounded-lg border border-stone-300 px-3 py-1.5 text-sm sm:col-span-2"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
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
      ) : menuGroups.length === 0 ? (
        <EmptyState title="No menu items found" description="Add categories and menu items above." />
      ) : (
        <div className="space-y-6">
          {menuGroups.map(({ category, items: categoryItems }) => (
            <section key={category._id} className="space-y-3">
              <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                <h2 className="text-base font-semibold text-stone-800">{category.name}</h2>
                <span className="text-xs text-stone-500">
                  {categoryItems.length} {categoryItems.length === 1 ? 'item' : 'items'}
                </span>
              </div>
              <div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {categoryItems.map((item) => (
                  <article
                    key={item._id}
                    className="min-w-0 space-y-3 rounded-xl border border-stone-200 bg-white p-4"
                  >
                    <div className="min-w-0">
                      <h3 className="break-words font-semibold text-stone-900">{item.name}</h3>
                      {item.description && (
                        <p className="mt-1 break-words text-xs text-stone-500">{item.description}</p>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-stone-800">{formatCurrency(item.price)}</span>
                      <button
                        onClick={() => handleToggle(item)}
                        className={`rounded-full border px-2.5 py-1 text-xs font-medium ${
                          item.isAvailable
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-rose-200 bg-rose-50 text-rose-700'
                        }`}
                      >
                        {item.isAvailable ? 'Available' : 'Unavailable'}
                      </button>
                    </div>
                    {isAdmin && (
                      <div className="flex justify-end gap-1 border-t border-stone-100 pt-2">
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
                          className="rounded p-1.5 text-stone-600 hover:bg-stone-100"
                          title="Edit"
                          aria-label={`Edit ${item.name}`}
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleArchive(item)}
                          className="rounded p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Archive"
                          aria-label={`Archive ${item.name}`}
                        >
                          <Archive className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
