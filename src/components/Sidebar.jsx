import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  Home, BookOpen, Tag, PenLine, Building2,
  Package, CreditCard, Users, User, ShoppingCart,
  Star, LayoutDashboard, ChevronRight
} from "lucide-react";

const NavLink = ({ to, icon: Icon, children }) => {
  const location = useLocation();
  const active =
    to === "/"
      ? location.pathname === "/"
      : location.pathname.startsWith(to);

  return (
    <Link
      to={to}
      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all duration-150 font-semibold text-xs uppercase tracking-wider ${
        active
          ? "bg-primary-deep text-white shadow-sm border-l-4 border-accent-gold"
          : "text-slate-600 hover:bg-primary-light hover:text-primary-deep"
      }`}
    >
      <Icon size={15} strokeWidth={2} className="shrink-0" />
      {children}
    </Link>
  );
};

export default function Sidebar() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  return (
    <aside className="w-64 bg-[#FAF9F6] text-slate-800 border-r border-slate-200/60 min-h-screen flex flex-col shrink-0">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-slate-200/60">
        <h1 className="text-2xl font-serif font-bold text-primary-deep flex items-center gap-2 tracking-wide">
          <BookOpen size={22} strokeWidth={1.8} className="text-accent-gold" />
          BookVerse
        </h1>
        <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest mt-1.5">
          {user?.role === "admin" ? "Admin Panel" : "Member Area"}
        </p>
      </div>

      <nav className="flex-1 px-3 py-6 space-y-1">
        {/* ADMIN MENU */}
        {user?.role === "admin" && (
          <>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest px-3.5 py-2">
              Overview
            </p>
            <NavLink to="/" icon={LayoutDashboard}>Dashboard</NavLink>

            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest px-3.5 py-2 mt-4">
              Katalog
            </p>
            <NavLink to="/books" icon={BookOpen}>Books</NavLink>
            <NavLink to="/categories" icon={Tag}>Categories</NavLink>
            <NavLink to="/authors" icon={PenLine}>Authors</NavLink>
            <NavLink to="/publishers" icon={Building2}>Publishers</NavLink>

            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest px-3.5 py-2 mt-4">
              Transaksi
            </p>
            <NavLink to="/admin/orders" icon={Package}>Orders</NavLink>
            <NavLink to="/admin/payments" icon={CreditCard}>Payments</NavLink>
            <NavLink to="/admin/customers" icon={Users}>Customers</NavLink>

            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest px-3.5 py-2 mt-4">
              Akun
            </p>
            <NavLink to="/admin/users" icon={User}>Users</NavLink>
          </>
        )}

        {/* MEMBER MENU */}
        {user?.role === "member" && (
          <>
            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest px-3.5 py-2">
              Menu Utama
            </p>
            <NavLink to="/member" icon={Home}>Home</NavLink>
            <NavLink to="/books" icon={BookOpen}>Katalog Buku</NavLink>
            <NavLink to="/cart" icon={ShoppingCart}>Keranjang</NavLink>

            <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest px-3.5 py-2 mt-4">
              Akun & Riwayat
            </p>
            <NavLink to="/orders" icon={Package}>Riwayat Order</NavLink>
            <NavLink to="/points" icon={Star}>Poin Saya</NavLink>
            <NavLink to="/profile" icon={User}>Profil</NavLink>
          </>
        )}
      </nav>

      {/* Bottom user badge */}
      {user && (
        <div className="px-5 py-4 border-t border-slate-200/60 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-primary-deep flex items-center justify-center text-white font-bold text-sm shrink-0 border border-slate-100 shadow-sm">
              {user.name?.[0]?.toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-slate-800 truncate leading-tight">{user.name}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">{user.role}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}