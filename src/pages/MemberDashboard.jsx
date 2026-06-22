import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import Loading from "../components/Loading";
import {
  ShoppingCart, Clock, CheckCircle, Wallet,
  BookOpen, Package, User, ChevronRight, Star
} from "lucide-react";

export default function MemberDashboard() {
    const [user, setUser] = useState(null);
    const [orders, setOrders] = useState([]);
    const [points, setPoints] = useState([]);
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadData(); }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [profileRes, ordersRes, pointsRes, cartRes] = await Promise.all([
                api.get("/profile"),
                api.get("/orders"),
                api.get("/points"),
                api.get("/cart"),
            ]);
            setUser(profileRes.data);
            setOrders(ordersRes.data.data || []);
            setPoints(pointsRes.data.data || []);
            setCart(cartRes.data.data);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <Loading />;

    const pendingOrders = orders.filter((o) => o.status === "pending");
    const paidOrders    = orders.filter((o) => o.status === "paid");
    const cartCount     = cart?.items?.length || 0;
    const totalSpent    = paidOrders.reduce((s, o) => s + Number(o.total_price), 0);

    return (
        <div className="space-y-8 max-w-5xl">

            {/* ── Welcome Banner ─────────────────────────────────────── */}
            <div className="relative bg-primary-deep rounded-3xl p-8 text-[#FAF9F6] overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-accent-gold/10 rounded-full translate-x-24 -translate-y-24 blur-3xl pointer-events-none"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent-crimson/10 rounded-full -translate-x-16 translate-y-16 blur-3xl pointer-events-none"></div>

                <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div>
                        <p className="text-[#FAF9F6]/60 text-xs font-bold uppercase tracking-widest mb-2">Selamat datang kembali</p>
                        <h1 className="text-3xl font-serif font-bold leading-tight tracking-wide">{user?.name}</h1>
                        <p className="text-[#FAF9F6]/50 text-sm mt-1 font-sans">{user?.email}</p>
                    </div>
                    <div className="bg-white/10 border border-white/20 backdrop-blur-sm rounded-2xl px-6 py-4 text-center min-w-[140px]">
                        <p className="text-[#FAF9F6]/60 text-xs font-bold uppercase tracking-widest mb-1">Poin Kamu</p>
                        <div className="flex items-center justify-center gap-1.5">
                            <Star size={20} className="text-accent-gold fill-accent-gold" />
                            <p className="text-3xl font-serif font-bold text-accent-gold leading-none">
                                {user?.points?.toLocaleString("id-ID") || "0"}
                            </p>
                        </div>
                        <p className="text-[#FAF9F6]/50 text-[10px] mt-1 font-sans">poin belanja</p>
                    </div>
                </div>
            </div>

            {/* ── Stats Cards ────────────────────────────────────────── */}
            <div>
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Ringkasan Aktivitas</h2>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <StatCard icon={ShoppingCart} label="Di Keranjang"    value={cartCount}                                  to="/cart"   accent="border-l-blue-500"    valueColor="text-blue-600" />
                    <StatCard icon={Clock}        label="Menunggu Bayar"  value={pendingOrders.length}                       to="/orders" accent="border-l-amber-400"   valueColor="text-amber-600" />
                    <StatCard icon={CheckCircle}  label="Order Selesai"   value={paidOrders.length}                          to="/orders" accent="border-l-emerald-500" valueColor="text-emerald-600" />
                    <StatCard icon={Wallet}       label="Total Belanja"   value={"Rp " + totalSpent.toLocaleString("id-ID")} to="/orders" accent="border-l-rose-500"    valueColor="text-accent-crimson" small />
                </div>
            </div>

            {/* ── Quick Actions ───────────────────────────────────────── */}
            <div>
                <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Akses Cepat</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <QuickLink to="/books"   icon={BookOpen}      label="Jelajah Buku" />
                    <QuickLink to="/cart"    icon={ShoppingCart}  label="Keranjang"   badge={cartCount > 0 ? cartCount : null} />
                    <QuickLink to="/orders"  icon={Package}       label="Pesanan Saya" />
                    <QuickLink to="/profile" icon={User}          label="Edit Profil" />
                </div>
            </div>

            {/* ── Recent Orders ───────────────────────────────────────── */}
            {orders.length > 0 && (
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">Order Terbaru</h2>
                        <Link to="/orders" className="text-xs text-primary-deep font-semibold hover:underline flex items-center gap-1">
                            Lihat semua <ChevronRight size={12} />
                        </Link>
                    </div>
                    <div className="bg-white rounded-2xl border border-slate-200/70 shadow-sm overflow-hidden">
                        {orders.slice(0, 3).map((order, i) => (
                            <div
                                key={order.id}
                                className={`flex items-center justify-between px-5 py-4 ${i < Math.min(orders.slice(0, 3).length - 1, 2) ? "border-b border-slate-100" : ""}`}
                            >
                                <div>
                                    <p className="text-xs font-bold text-slate-700">{order.invoice_number}</p>
                                    <p className="text-[10px] text-slate-400 mt-0.5">
                                        {new Date(order.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <p className="text-sm font-bold text-slate-800">
                                        Rp {Number(order.total_price).toLocaleString("id-ID")}
                                    </p>
                                    <StatusBadge status={order.status} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function StatCard({ icon: Icon, label, value, to, accent, valueColor, small }) {
    return (
        <Link to={to} className={`bg-white rounded-2xl border-l-4 ${accent} border border-slate-200/70 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all p-5 flex flex-col gap-2`}>
            <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</p>
                <Icon size={16} strokeWidth={2} className="text-slate-300" />
            </div>
            <p className={`font-serif font-bold leading-none ${small ? "text-base" : "text-3xl"} ${valueColor}`}>{value}</p>
        </Link>
    );
}

function QuickLink({ to, icon: Icon, label, badge }) {
    return (
        <Link to={to} className="relative flex flex-col items-center justify-center gap-2 bg-white rounded-2xl border border-slate-200/70 p-5 hover:border-accent-gold/40 hover:shadow-md hover:-translate-y-0.5 transition-all text-center">
            <Icon size={28} strokeWidth={1.5} className="text-primary-deep" />
            <span className="text-xs font-semibold text-slate-600">{label}</span>
            {badge && (
                <span className="absolute top-2 right-2 bg-accent-crimson text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {badge}
                </span>
            )}
        </Link>
    );
}

function StatusBadge({ status }) {
    const map = {
        pending:   "bg-amber-100 text-amber-700 border-amber-200",
        paid:      "bg-emerald-100 text-emerald-700 border-emerald-200",
        cancelled: "bg-red-100 text-red-600 border-red-200",
    };
    return (
        <span className={`text-[10px] font-bold capitalize border px-2.5 py-1 rounded-full ${map[status] || "bg-slate-100 text-slate-500"}`}>
            {status}
        </span>
    );
}
