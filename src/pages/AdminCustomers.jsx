import { useEffect, useState } from "react";
import api from "../api/axios";
import Loading from "../components/Loading";
import { Users, Star, TrendingUp, Search, Phone, MapPin, Cake } from "lucide-react";

export default function AdminCustomers() {
    const [customers, setCustomers] = useState([]);
    const [filtered,  setFiltered]  = useState([]);
    const [search,    setSearch]    = useState("");
    const [loading,   setLoading]   = useState(true);

    useEffect(() => { loadCustomers(); }, []);

    useEffect(() => {
        if (!search.trim()) { setFiltered(customers); return; }
        const q = search.toLowerCase();
        setFiltered(customers.filter(c =>
            c.user?.name?.toLowerCase().includes(q) ||
            c.user?.email?.toLowerCase().includes(q) ||
            c.phone?.toLowerCase().includes(q) ||
            c.address?.toLowerCase().includes(q)
        ));
    }, [customers, search]);

    const loadCustomers = async () => {
        try {
            setLoading(true);
            const res = await api.get("/customers");
            setCustomers(res.data.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const totalPoints = customers.reduce((s, c) => s + Number(c.user?.points || 0), 0);

    if (loading) return <Loading />;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-serif font-bold text-primary-deep">Data Pelanggan</h1>
                <p className="text-slate-400 text-sm mt-1">Daftar seluruh pelanggan terdaftar</p>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="bg-primary-deep rounded-xl p-5 text-white shadow relative overflow-hidden">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-xs font-semibold opacity-70 uppercase tracking-wider">Total Pelanggan</p>
                            <p className="text-4xl font-serif font-bold mt-1">{customers.length}</p>
                        </div>
                        <Users size={32} strokeWidth={1.2} className="opacity-20" />
                    </div>
                </div>
                <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl p-5 text-white shadow relative overflow-hidden">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-xs font-semibold opacity-70 uppercase tracking-wider">Total Poin Beredar</p>
                            <p className="text-3xl font-serif font-bold mt-1">{totalPoints.toLocaleString("id-ID")}</p>
                        </div>
                        <Star size={32} strokeWidth={1.2} className="opacity-20" />
                    </div>
                </div>
                <div className="bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl p-5 text-white shadow relative overflow-hidden col-span-2 sm:col-span-1">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-xs font-semibold opacity-70 uppercase tracking-wider">Rata-rata Poin</p>
                            <p className="text-3xl font-serif font-bold mt-1">
                                {customers.length > 0
                                    ? Math.round(totalPoints / customers.length).toLocaleString("id-ID")
                                    : 0}
                            </p>
                            <p className="text-xs opacity-60 mt-0.5">per pelanggan</p>
                        </div>
                        <TrendingUp size={32} strokeWidth={1.2} className="opacity-20" />
                    </div>
                </div>
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-96">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                <input
                    type="text"
                    placeholder="Cari nama, email, telepon, atau alamat..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-gold/50 text-slate-800 placeholder:text-slate-400"
                />
            </div>

            {/* Grid */}
            {filtered.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/70 shadow-sm p-16 text-center text-slate-400">
                    <Users size={48} strokeWidth={1} className="mx-auto mb-3 text-slate-200" />
                    <p className="font-serif font-semibold text-slate-600">Tidak ada pelanggan ditemukan.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filtered.map(customer => <CustomerCard key={customer.id} customer={customer} />)}
                </div>
            )}

            <p className="text-xs text-slate-400 text-right">
                Menampilkan {filtered.length} dari {customers.length} pelanggan
            </p>
        </div>
    );
}

function CustomerCard({ customer }) {
    const user    = customer.user;
    const initial = user?.name?.[0]?.toUpperCase() || "?";

    const AVATAR_COLORS = [
        "from-primary-deep to-indigo-700",
        "from-pink-500 to-rose-600",
        "from-teal-500 to-emerald-600",
        "from-amber-500 to-orange-600",
        "from-blue-500 to-cyan-600",
    ];
    const colorIdx = (user?.id || 0) % AVATAR_COLORS.length;

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/70 p-5 hover:border-accent-gold/40 hover:shadow-md transition">
            {/* Top */}
            <div className="flex items-center gap-3 mb-4">
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${AVATAR_COLORS[colorIdx]} flex items-center justify-center text-white font-bold text-lg shrink-0`}>
                    {initial}
                </div>
                <div className="min-w-0">
                    <p className="font-bold text-slate-800 truncate">{user?.name || "—"}</p>
                    <p className="text-xs text-slate-500 truncate">{user?.email || "—"}</p>
                </div>
            </div>

            {/* Details */}
            <div className="space-y-2 text-sm">
                <Row icon={Phone}  label="Telepon" value={customer.phone || "—"} />
                <Row icon={MapPin} label="Alamat"  value={customer.address || "—"} />
                <Row icon={Cake}   label="Lahir"
                    value={customer.birth_date
                        ? new Date(customer.birth_date).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })
                        : "—"
                    }
                />
            </div>

            {/* Footer */}
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-accent-gold font-bold text-sm">
                    <Star size={13} className="fill-accent-gold text-accent-gold" />
                    <span>{Number(user?.points || 0).toLocaleString("id-ID")} poin</span>
                </div>
                <span className="text-xs text-slate-400">
                    Bergabung {new Date(customer.created_at).toLocaleDateString("id-ID", { month: "short", year: "numeric" })}
                </span>
            </div>
        </div>
    );
}

function Row({ icon: Icon, label, value }) {
    return (
        <div className="flex items-start gap-2 text-slate-600">
            <Icon size={13} className="shrink-0 mt-0.5 text-slate-400" />
            <span className="text-slate-400 shrink-0 w-14 text-xs mt-0.5">{label}</span>
            <span className="flex-1 truncate text-slate-700 text-xs">{value}</span>
        </div>
    );
}
