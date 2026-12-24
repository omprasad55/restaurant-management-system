import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ClipboardList,
  UtensilsCrossed,
  Tags,
  QrCode,
  Users,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../features/auth/AuthContext.jsx';

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/orders', label: 'Orders', icon: ClipboardList },
    { to: '/admin/menu', label: 'Menu', icon: UtensilsCrossed },
    ...(user?.role === 'ADMIN'
      ? [
          { to: '/admin/categories', label: 'Categories', icon: Tags },
          { to: '/admin/tables', label: 'Tables & QR', icon: QrCode },
          { to: '/admin/staff', label: 'Staff', icon: Users },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col md:flex-row">
      <aside className="sticky top-0 z-30 w-full bg-stone-900 text-stone-100 shrink-0 flex flex-col md:h-screen md:w-60 md:self-start">
        <div className="px-5 py-4 border-b border-stone-800 flex items-center justify-between">
          <Link to="/admin" className="text-lg font-bold tracking-tight text-amber-400">
            TableBite
          </Link>
          <span className="text-[11px] uppercase tracking-wider bg-stone-800 px-2 py-0.5 rounded text-stone-300">
            {user?.role}
          </span>
        </div>

        <nav className="grid grid-cols-2 sm:grid-cols-3 gap-1 p-2 md:flex md:flex-col">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex min-w-0 items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${
                  isActive
                    ? 'bg-amber-600 text-white'
                    : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-stone-800 flex items-center justify-between gap-2 text-xs">
          <div className="min-w-0">
            <p className="font-medium text-white truncate">{user?.name}</p>
            <p className="text-stone-400 truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg text-stone-300 hover:bg-stone-800 hover:text-white"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 md:p-6 max-w-6xl w-full mx-auto">
        <Outlet />
      </main>
    </div>
  );
}
