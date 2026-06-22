import { useEffect, useState } from "react";
import api from "../api/axios";
import Loading from "../components/Loading";
import Swal from "sweetalert2";
import {
  CreditCard, Banknote, Smartphone, Landmark,
  Clock, CheckCircle, XCircle, Search, Filter,
  Wallet, TrendingUp, RefreshCw, ListOrdered
} from "lucide-react";

const STATUS_STYLE = {
  pending:  "bg-amber-100 text-amber-700 border-amber-200",
  paid:     "bg-emerald-100 text-emerald-700 border-emerald-200",
  verified: "bg-blue-100 text-blue-700 border-blue-200",
  failed:   "bg-red-100 text-red-600 border-red-200",
  rejected: "bg-red-100 text-red-600 border-red-200",
};

const STATUS_ICON = {
  pending:  Clock,
  paid:     CheckCircle,
  verified: CheckCircle,
  failed:   XCircle,
  rejected: XCircle,
};

const METHOD_ICON = {
  cash:            Banknote,
  transfer:        Landmark,
  digital_wallet:  Smartphone,
};

export default function AdminPayments() {
  const [payments,     setPayments]     = useState([]);
  const [filtered,     setFiltered]     = useState([]);
  const [search,       setSearch]       = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading,      setLoading]      = useState(true);

  useEffect(() => { loadPayments(); }, []);

  useEffect(() => {
    let data = [...payments];
    if (filterStatus !== "all") data = data.filter(p => p.status === filterStatus);
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter(p =>
        p.order?.invoice_number?.toLowerCase().includes(q) ||
        p.order?.customer?.user?.name?.toLowerCase().includes(q) ||
        p.payment_method?.toLowerCase().includes(q)
      );
    }
    setFiltered(data);
  }, [payments, search, filterStatus]);

  const loadPayments = async () => {
    try {
      setLoading(true);
      const res = await api.get("/payments");
      setPayments(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id, current) => {
    const { value: status } = await Swal.fire({
      title: "Ubah Status Pembayaran",
      input: "select",
      inputOptions: {
        pending:  "Pending",
        paid:     "Paid (Lunas)",
        verified: "Verified",
        failed:   "Failed",
        rejected: "Rejected",
      },
      inputValue: current,
      showCancelButton: true,
      confirmButtonText: "Simpan",
      confirmButtonColor: "#0F2C59",
      cancelButtonText: "Batal",
    });
    if (!status || status === current) return;
    try {
      await api.put(`/payments/${id}/status`, { status });
      Swal.fire({ icon: "success", title: "Status diperbarui", timer: 1500, showConfirmButton: false });
      loadPayments();
    } catch (err) {
      Swal.fire("Error", err.response?.data?.message || "Gagal update", "error");
    }
  };

  const totalVerified = payments
    .filter(p => p.status === "verified" || p.status === "paid")
    .reduce((s, p) => s + Number(p.amount || p.order?.total_price || 0), 0);

  if (loading) return <Loading />;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-serif font-bold text-primary-deep">Manajemen Pembayaran</h1>
        <p className="text-slate-400 text-sm mt-1">Verifikasi dan kelola status pembayaran order</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Pembayaran" value={payments.length}                                           icon={ListOrdered}  color="from-primary-deep to-blue-700" />
        <StatCard label="Menunggu"         value={payments.filter(p => p.status === "pending").length}   icon={Clock}        color="from-amber-400 to-amber-600" />
        <StatCard label="Lunas"            value={payments.filter(p => p.status === "paid" || p.status === "verified").length} icon={CheckCircle} color="from-emerald-500 to-emerald-700" />
        <StatCard label="Total Diterima"   value={"Rp " + totalVerified.toLocaleString("id-ID")}         icon={Wallet}       color="from-violet-500 to-purple-700" small />
      </div>

      {/* Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
          <input
            type="text"
            placeholder="Cari invoice, nama pelanggan, atau metode..."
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
            <option value="verified">Verified</option>
            <option value="failed">Failed</option>
            <option value="rejected">Rejected</option>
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
                <th className="px-5 py-4 text-left">Metode</th>
                <th className="px-5 py-4 text-right">Jumlah</th>
                <th className="px-5 py-4 text-center">Status</th>
                <th className="px-5 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-16 text-slate-400">
                    <CreditCard size={40} strokeWidth={1} className="mx-auto mb-2 text-slate-300" />
                    Tidak ada pembayaran ditemukan.
                  </td>
                </tr>
              ) : filtered.map(payment => {
                const StatusIcon = STATUS_ICON[payment.status] || Clock;
                const MethodIcon = METHOD_ICON[payment.payment_method] || CreditCard;
                return (
                  <tr key={payment.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800 text-xs">{payment.order?.invoice_number || "—"}</p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {new Date(payment.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                      </p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-800">{payment.order?.customer?.user?.name || "—"}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{payment.order?.customer?.user?.email || ""}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 text-slate-600 text-xs font-medium">
                        <MethodIcon size={13} className="text-slate-400" />
                        {payment.payment_method || "—"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right font-bold text-slate-800">
                      Rp {Number(payment.amount || payment.order?.total_price || 0).toLocaleString("id-ID")}
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${STATUS_STYLE[payment.status] || "bg-slate-100 text-slate-500"}`}>
                        <StatusIcon size={11} strokeWidth={2.5} />
                        {payment.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <button
                        onClick={() => handleUpdateStatus(payment.id, payment.status)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs bg-primary-light text-primary-deep rounded-lg hover:bg-primary-deep hover:text-white transition font-semibold"
                      >
                        <RefreshCw size={11} /> Ubah Status
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/50 text-xs text-slate-400">
          Menampilkan {filtered.length} dari {payments.length} pembayaran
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
