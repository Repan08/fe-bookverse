import { Routes, Route } from "react-router-dom";

// AUTH
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

// LAYOUT PROTECTION
import ProtectedRoute from "../components/ProtectedRoute";
import AdminRoute from "../components/AdminRoute";

// ADMIN PAGES
import Dashboard from "../pages/admin/Dashboard";
import Books from "../pages/admin/Books";
import Categories from "../pages/admin/Categories";
import Authors from "../pages/admin/Authors";
import Publishers from "../pages/admin/Publishers";

// MEMBER PAGES
import MemberDashboard from "../pages/MemberDashboard"
import BookDetail from "../pages/member/BookDetail";
import Cart from "../pages/member/Cart";
import Orders from "../pages/member/Orders";
import OrderDetail from "../pages/OrderDetail";
import Profile from "../pages/member/Profile";
import PointHistory from "../pages/member/PointHistory";

// ADMIN TRANSAKSI
import AdminOrders from "../pages/AdminOrders";
import AdminPayments from "../pages/AdminPayments";
import AdminCustomers from "../pages/AdminCustomers";
import Users from "../pages/Users";

// CRUD ADMIN
import CreateBook from "../pages/CreateBook";
import EditBook from "../pages/EditBook";
import CreateCategory from "../pages/CreateCategory";
import EditCategory from "../pages/EditCategory";
import CreateAuthors from "../pages/CreateAuthors";
import EditAuthors from "../pages/EditAuthors";
import CreatePublishers from "../pages/CreatePublishers";
import EditPublisher from "../pages/EditPublisher";

export default function AppRoutes() {
  return (
    <Routes>

      {/* AUTH */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* DASHBOARD ADMIN */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <Dashboard />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      {/* MEMBER DASHBOARD */}
      <Route
        path="/member"
        element={
          <ProtectedRoute>
            <MemberDashboard />
          </ProtectedRoute>
        }
      />

      {/* BOOKS */}
      <Route
        path="/books"
        element={
          <ProtectedRoute>
            <Books />
          </ProtectedRoute>
        }
      />

      <Route
        path="/books/create"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <CreateBook />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/books/edit/:id"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <EditBook />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/books/:id"
        element={
          <ProtectedRoute>
            <BookDetail />
          </ProtectedRoute>
        }
      />

      {/* CATEGORY */}
      <Route
        path="/categories"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <Categories />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/categories/create"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <CreateCategory />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/categories/edit/:id"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <EditCategory />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      {/* AUTHORS */}
      <Route
        path="/authors"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <Authors />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/authors/create"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <CreateAuthors />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/authors/edit/:id"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <EditAuthors />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      {/* PUBLISHERS */}
      <Route
        path="/publishers"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <Publishers />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/publishers/create"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <CreatePublishers />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/publishers/edit/:id"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <EditPublisher />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      {/* ADMIN TRANSAKSI */}
      <Route
        path="/admin/orders"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <AdminOrders />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/payments"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <AdminPayments />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/customers"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <AdminCustomers />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin/users"
        element={
          <ProtectedRoute>
            <AdminRoute>
              <Users />
            </AdminRoute>
          </ProtectedRoute>
        }
      />

      {/* MEMBER FEATURES */}
      <Route
        path="/cart"
        element={
          <ProtectedRoute>
            <Cart />
          </ProtectedRoute>
        }
      />

      <Route
        path="/orders"
        element={
          <ProtectedRoute>
            <Orders />
          </ProtectedRoute>
        }
      />

      <Route
        path="/orders/:id"
        element={
          <ProtectedRoute>
            <OrderDetail />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />

      <Route
        path="/points"
        element={
          <ProtectedRoute>
            <PointHistory />
          </ProtectedRoute>
        }
      />

    </Routes>
  );
}