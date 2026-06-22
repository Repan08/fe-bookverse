import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import Loading from "../../components/Loading";
import {
  BookOpen, User, Package, Wallet, Layers, Tag,
  PenLine, Building2, ChevronRight, BarChart2
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, CartesianGrid, Cell,
} from "recharts";

const CHART_COLORS = ["#0F2C59", "#cda052", "#10b981", "#f59e0b", "#8C1D40"];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white border border-slate-100 shadow-xl rounded-xl px-4 py-3">
        <p className="font-semibold text-slate-700 text-sm">{label}</p>
        <p className="text-primary-deep font-bold text-lg">{payload[0].value}</p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [stats,   setStats]   = useState(null);
  const [catalog, setCatalog] = useState({ books: 0, categories: 0, authors: 0, publishers: 0, stock: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [dashRes, booksRes, catRes, authRes, pubRes] = await Promise.all([
        api.get("/dashboard"),
        api.get("/books"),
        api.get("/categories"),
        api.get("/authors"),
        api.get("/publishers"),
      ]);
      setStats(dashRes.data);
      const booksArr = booksRes.data.data?.data || [];
      const stock    = booksArr.reduce((t, b) => t + Number(b.stock || 0), 0);
      setCatalog({
        books:      booksArr.length,
        categories: catRes.data.data?.length || 0,
        authors:    authRes.data.data?.length || 0,
        publishers: pubRes.data.data?.length || 0,
        stock,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading />;

  const chartData = [
    { name: "Books",      total: catalog.books },
    { name: "Categories", total: catalog.categories },
    { name: "Authors",    total: catalog.authors },
    { name: "Publishers", total: catalog.publishers },
  ];

  const quickLinks = [
    { to: "/books",           icon: BookOpen,   label: "Kelola Buku" },
    { to: "/admin/orders",    icon: Package,    label: "Lihat Order" },
    { to: "/admin/payments",  icon: Wallet,     label: "Pembayaran" },
    { to: "/admin/customers", icon: User,       label: "Data Pelanggan" },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-serif font-bold text-primary-deep">Dashboard</h1>
        <p className="text-slate-500 mt-1 text-sm">Selamat datang! Berikut ringkasan data BookVerse.</p>
      </div>

      {/* Top stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard title="Total Buku"  value={stats?.books?.toLocaleString() || 0}
          icon={BookOpen} gradient="from-blue-500 to-blue-700"    desc="Judul terdaftar" />
        <StatCard title="Total User"  value={stats?.users?.toLocaleString() || 0}
          icon={User}     gradient="from-violet-500 to-purple-700" desc="Pengguna aktif" />
        <StatCard title="Total Order" value={stats?.orders?.toLocaleString() || 0}
          icon={Package}  gradient="from-amber-400 to-yellow-600"  desc="Semua transaksi" />
        <StatCard title="Revenue"
          value={"Rp " + Number(stats?.revenue || 0).toLocaleString("id-ID")}
          icon={Wallet}   gradient="from-green-500 to-emerald-700"
          desc="Order lunas" small />
      </div>

      {/* Secondary mini cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
        <MiniCard label="Total Stok"  value={catalog.stock.toLocaleString()} icon={Layers}    color="bg-violet-50  text-violet-700" />
        <MiniCard label="Kategori"    value={catalog.categories}              icon={Tag}       color="bg-emerald-50 text-emerald-700" />
        <MiniCard label="Penulis"     value={catalog.authors}                 icon={PenLine}   color="bg-amber-50   text-amber-700" />
        <MiniCard label="Penerbit"    value={catalog.publishers}              icon={Building2} color="bg-rose-50    text-rose-700" />
        <MiniCard label="Judul Buku"  value={catalog.books}                   icon={BookOpen}  color="bg-blue-50    text-blue-700" />
      </div>

      {/* Chart + Quick Links */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar chart */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-serif font-bold text-primary-deep">Statistik Katalog</h2>
              <p className="text-sm text-slate-400">Jumlah per kategori data</p>
            </div>
            <span className="flex items-center gap-1 text-xs bg-primary-light text-primary-deep font-semibold px-3 py-1 rounded-full">
              <BarChart2 size={11} /> All Time
            </span>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={chartData} barSize={44}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: "#6b7280", fontSize: 13 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: "#6b7280", fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: "#EEF4F8" }} />
              <Bar dataKey="total" radius={[8, 8, 0, 0]}>
                {chartData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Quick links */}
        <div className="flex flex-col gap-4">
          <div className="bg-primary-deep text-[#FAF9F6] rounded-2xl p-6 shadow-lg">
            <BookOpen size={28} strokeWidth={1.5} className="text-accent-gold mb-3" />
            <h3 className="text-lg font-serif font-bold">BookVerse Admin</h3>
            <p className="text-sm opacity-70 mt-1">Kelola buku, pelanggan, order, dan pembayaran dari sini.</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Akses Cepat</p>
            <div className="space-y-1">
              {quickLinks.map(({ to, icon: Icon, label }) => (
                <Link key={to} to={to}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-primary-light transition text-sm text-slate-700 font-medium group">
                  <Icon size={15} strokeWidth={2} className="text-slate-400 group-hover:text-primary-deep transition" />
                  <span className="flex-1">{label}</span>
                  <ChevronRight size={13} className="text-slate-300 group-hover:text-primary-deep transition" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, gradient, desc, small }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl p-6 text-white shadow-lg bg-gradient-to-br ${gradient}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold opacity-80 uppercase tracking-wider">{title}</p>
          <p className={`font-bold mt-2 ${small ? "text-xl leading-tight" : "text-4xl"}`}>{value}</p>
          {desc && <p className="text-xs mt-1.5 opacity-70">{desc}</p>}
        </div>
        <Icon size={36} strokeWidth={1.2} className="opacity-25" />
      </div>
      <div className="absolute -bottom-4 -right-4 w-24 h-24 rounded-full bg-white/10" />
    </div>
  );
}

function MiniCard({ label, value, icon: Icon, color }) {
  return (
    <div className={`rounded-xl p-4 flex items-center gap-3 ${color}`}>
      <Icon size={22} strokeWidth={1.8} className="shrink-0 opacity-70" />
      <div>
        <p className="text-xs font-medium opacity-70">{label}</p>
        <p className="font-bold text-lg leading-tight">{value}</p>
      </div>
    </div>
  );
}
