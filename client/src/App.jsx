import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './features/auth/AuthContext.jsx';
import { CartProvider } from './features/cart/CartContext.jsx';
import { Spinner } from './components/UI.jsx';
import { AdminLayout } from './layouts/AdminLayout.jsx';

import { HomePage } from './pages/HomePage.jsx';
import { TableMenuPage } from './pages/customer/TableMenuPage.jsx';
import { MenuItemPage } from './pages/customer/MenuItemPage.jsx';
import { CartPage } from './pages/customer/CartPage.jsx';
import { CheckoutPage } from './pages/customer/CheckoutPage.jsx';
import { OrderSuccessPage } from './pages/customer/OrderSuccessPage.jsx';
import { TrackOrderPage } from './pages/customer/TrackOrderPage.jsx';

import { AdminLoginPage } from './pages/admin/AdminLoginPage.jsx';
import { DashboardPage } from './pages/admin/DashboardPage.jsx';
import { OrdersPage } from './pages/admin/OrdersPage.jsx';
import { OrderDetailsPage } from './pages/admin/OrderDetailsPage.jsx';
import { MenuManagementPage } from './pages/admin/MenuManagementPage.jsx';
import { CategoryManagementPage } from './pages/admin/CategoryManagementPage.jsx';
import { TableManagementPage } from './pages/admin/TableManagementPage.jsx';
import { StaffManagementPage } from './pages/admin/StaffManagementPage.jsx';

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  if (loading) return <Spinner text="Checking session..." />;
  if (!user) return <Navigate to="/admin/login" replace />;
  if (adminOnly && user.role !== 'ADMIN') return <Navigate to="/admin" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Routes>
            <Route path="/" element={<HomePage />} />

            {/* Customer QR ordering routes */}
            <Route path="/menu/:tableToken" element={<TableMenuPage />} />
            <Route path="/menu/:tableToken/item/:itemId" element={<MenuItemPage />} />
            <Route path="/menu/:tableToken/cart" element={<CartPage />} />
            <Route path="/menu/:tableToken/checkout" element={<CheckoutPage />} />
            <Route path="/order/success" element={<OrderSuccessPage />} />
            <Route path="/order/track/:trackingToken" element={<TrackOrderPage />} />

            {/* Admin/Staff routes */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="orders/:orderId" element={<OrderDetailsPage />} />
              <Route path="menu" element={<MenuManagementPage />} />
              <Route
                path="categories"
                element={
                  <ProtectedRoute adminOnly>
                    <CategoryManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="tables"
                element={
                  <ProtectedRoute adminOnly>
                    <TableManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="staff"
                element={
                  <ProtectedRoute adminOnly>
                    <StaffManagementPage />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
