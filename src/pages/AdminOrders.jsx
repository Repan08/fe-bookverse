import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import Swal from "sweetalert2";
import Loading from "../components/Loading";
import {
  Package, Clock, CheckCircle, XCircle,
  Search, Filter, Trash2, Eye, RefreshCw,
  TrendingUp, Wallet, ListOrdered
} from "lucide-react";

const STATUS_STYLE = {
  pending:   "bg-amber-100 text-amber-700 border-amber-200",
  paid:      "bg-emerald-100 text-emerald-700 border-emerald-200",
  cancelled: "bg-red-100 text-red-600 border-red-200",
};

const STATUS_ICON = {
  pending:   Clock,
  paid:      CheckCircle,
  cancelled: XCircle,
};

export default function AdminOrders() {
  const [orders,       setOrders]       = useState([]);
  const [filtered,     setFiltered]     = useState([]);
  const [search,       setSearch]       = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading,      setLoading]      = useState(true);
  const navigate = useNavigate();

  useEffect(() => { loadOrders(); }, []);

  useEffect(() => {
    let data = [...orders];
    if (filterStatus !== "all") data = data.filter(o => o.status === filterStatus);
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter(o =>
        o.invoice_number?.toLowerCase().includes(q) ||
        o.customer?.user?.name?.toLowerCase().includes(q) ||
        o.customer?.user?.email?.toLowerCase().includes(q)
      );
    }
    setFiltered(data);
  }, [orders, search, filterStatus]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const res = await api.get("/orders");
      setOrders(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, current) => {
    const { value: status } = await Swal.fire({
      title: "Ubah Status Order",
      input: "select",
      inputOptions: { pending: "Pending", paid: "Paid", cancelled: "Cancelled" },
      inputValue: current,
      showCancelButton: true,
      confirmButtonText: "Simpan",
      confirmButtonColor: "#0F2C59",
      cancelButtonText: "Batal",
    });
    if (!status || status === current) return;
    try {
      await api.put(`/orders/${id}/status`, { status });
      Swal.fire({ icon: "success", title: "Status diperbarui", timer: 1500, showConfirmButton: false });
      loadOrders();
    } catch (err) {
      Swal.fire("Error", err.response?.data?.message || "Gagal update", "error");
    }
  };

  const handleDelete = async (id, invoice) => {
    const ok = await Swal.fire({
      title: `Hapus order ${invoice}?`,
      text: "Data akan dihapus permanen.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#8C1D40",
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
    });
    if (!ok.isConfirmed) return;
    try {
      await api.delete(`/orders/${id}`);
      Swal.fire({ icon: "success", title: "Order dihapus", timer: 1500, showConfirmButton: false });
      loadOrders();
    } catch (err) {
      Swal.fire("Error", err.response?.data?.message || "Gagal hapus", "error");
    }
  };

  const revenue    = orders.filter(o => o.status === "paid").reduce((s, o) => s + Number(o.total_price), 0);
  const cntPending = orders.filter(o => o.status === "pending").length;
  const cntPaid    = orders.filter(o => o.status === "paid").length;

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-serif font-bold text-primary-deep">Manajemen Order</h1>
        <p className="text-slate-400 text-sm mt-1">Semua transaksi order dari seluruh pelanggan</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Order"   value={orders.length}                               icon={ListOrdered}   color="from-primary-deep to-blue-700" />
        <StatCard label="Pending"       value={cntPending}                                  icon={Clock}         color="from-amber-400 to-amber-600" />
        <StatCard label="Lunas"         value={cntPaid}                                     icon={CheckCircle}   color="from-emerald-500 to-emerald-700" />
        <StatCard label="Total Revenue" value={"Rp " + revenue.toLocaleString("id-ID")}    icon={Wallet}        color="from-violet-500 to-purple-700" small />
      </div>

      {/* Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
          <input
            type="text"
            placeholder="Cari invoice atau nama pelanggan..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-gold/50 text-slate-800 placeholder:text-slate-400"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={13} />
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-gold/50 text-slate-700 appearance-none cursor-pointer"
          >
            <option value="all">Semua Status</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200/70 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
                <th className="px-5 py-4 text-left">Invoice</th>
                <th className="px-5 py-4 text-left">Pelanggan</th>
                <th className="px-5 py-4 text-center">Item</th>
                <th className="px-5 py-4 text-right">Total</th>
                <th className="px-5 py-4 text-center">Status</th>
                <th className="px-5 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-slate-400">
                    <Package size={40} strokeWidth={1} className="mx-auto mb-2 text-slate-300" />
                    Tidak ada order ditemukan.
                  </td>
                </tr>
              ) : filtered.map(order => {
                const StatusIcon = STATUS_ICON[order.status] || Package;
                return (
                  <tr key={order.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800 text-xs">{order.invoice_number}</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {new Date(order.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800">{order.customer?.user?.name || "—"}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{order.customer?.user?.email || ""}</p>
                    </td>
                    <td className="px-5 py-4 text-center text-slate-600">
                      {order.items?.length || 0} item
                    </td>
                    <td className="px-5 py-4 text-right font-bold text-slate-800">
                      Rp {Number(order.total_price).toLocaleString("id-ID")}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${STATUS_STYLE[order.status] || "bg-slate-100 text-slate-500"}`}>
                        <StatusIcon size={11} strokeWidth={2.5} />
                        {order.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button onClick={() => navigate(`/orders/${order.id}`)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-50 transition font-semibold">
                          <Eye size={11} /> Detail
                        </button>
                        <button onClick={() => handleUpdateStatus(order.id, order.status)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-primary-light text-primary-deep rounded-lg hover:bg-primary-deep hover:text-white transition font-semibold">
                          <RefreshCw size={11} /> Status
                        </button>
                        <button onClick={() => handleDelete(order.id, order.invoice_number)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-red-50 text-accent-crimson rounded-lg hover:bg-red-100 transition font-semibold">
                          <Trash2 size={11} /> Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 text-xs text-slate-400">
          Menampilkan {filtered.length} dari {orders.length} order
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color, small }) {
  return (
    <div className={`relative overflow-hidden rounded-xl p-5 text-white shadow bg-gradient-to-br ${color}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs opacity-80 font-semibold uppercase tracking-wider">{label}</p>
          <p className={`font-serif font-bold mt-1 ${small ? "text-base leading-tight" : "text-3xl"}`}>{value}</p>
        </div>
        <Icon size={30} strokeWidth={1.2} className="opacity-20" />
      </div>
    </div>
  );
}
