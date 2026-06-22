import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import Swal from "sweetalert2";
import Loading from "../../components/Loading";
import { Building2, Search, Plus, Pencil, Trash2 } from "lucide-react";

export default function Publishers() {
    const [publishers, setPublishers] = useState([]);
    const [filtered,   setFiltered]   = useState([]);
    const [search,     setSearch]     = useState("");
    const [loading,    setLoading]    = useState(true);

    useEffect(() => { loadPublishers(); }, []);

    useEffect(() => {
        if (!search.trim()) { setFiltered(publishers); return; }
        const q = search.toLowerCase();
        setFiltered(publishers.filter(p => p.name.toLowerCase().includes(q)));
    }, [publishers, search]);

    const loadPublishers = async () => {
        try {
            setLoading(true);
            const res = await api.get("/publishers");
            setPublishers(res.data.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const deletePublisher = async (id, name) => {
        const ok = await Swal.fire({
            title: `Hapus penerbit "${name}"?`,
            text: "Data tidak bisa dikembalikan.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#8C1D40",
            confirmButtonText: "Hapus",
            cancelButtonText: "Batal",
        });
        if (!ok.isConfirmed) return;
        try {
            await api.delete(`/publishers/${id}`);
            Swal.fire({ icon: "success", title: "Penerbit dihapus", timer: 1500, showConfirmButton: false });
            loadPublishers();
        } catch (err) {
            Swal.fire("Error", err.response?.data?.message || "Gagal menghapus", "error");
        }
    };

    if (loading) return <Loading />;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-serif font-bold text-primary-deep">Penerbit</h1>
                    <p className="text-slate-400 text-sm mt-1">{publishers.length} penerbit terdaftar</p>
                </div>
                <Link to="/publishers/create"
                    className="flex items-center gap-2 bg-primary-deep hover:opacity-90 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition">
                    <Plus size={14} /> Tambah Penerbit
                </Link>
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-72">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                <input
                    type="text"
                    placeholder="Cari penerbit..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-gold/50 text-slate-800 placeholder:text-slate-400"
                />
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200/70 overflow-hidden">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
                            <th className="px-6 py-3.5 text-left w-16">ID</th>
                            <th className="px-6 py-3.5 text-left">Nama Penerbit</th>
                            <th className="px-6 py-3.5 text-right">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {filtered.length === 0 ? (
                            <tr>
                                <td colSpan={3} className="text-center py-16 text-slate-400">
                                    <Building2 size={36} strokeWidth={1} className="mx-auto mb-2 text-slate-300" />
                                    Tidak ada penerbit ditemukan.
                                </td>
                            </tr>
                        ) : filtered.map(pub => (
                            <tr key={pub.id} className="hover:bg-slate-50/60 transition">
                                <td className="px-6 py-4 text-slate-400 font-mono text-xs">{pub.id}</td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center text-white font-bold text-xs shrink-0">
                                            {pub.name?.[0]?.toUpperCase()}
                                        </div>
                                        <span className="font-medium text-slate-800">{pub.name}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center justify-end gap-2">
                                        <Link to={`/publishers/edit/${pub.id}`}
                                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 transition font-semibold">
                                            <Pencil size={11} /> Edit
                                        </Link>
                                        <button onClick={() => deletePublisher(pub.id, pub.name)}
                                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs bg-red-50 text-accent-crimson rounded-lg hover:bg-red-100 transition font-semibold">
                                            <Trash2 size={11} /> Hapus
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className="px-6 py-3 border-t border-slate-100 bg-slate-50/50 text-xs text-slate-400">
                    Menampilkan {filtered.length} dari {publishers.length} penerbit
                </div>
            </div>
        </div>
    );
}
