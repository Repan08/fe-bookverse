import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import Loading from "../../components/Loading";

export default function PointHistory() {
    const [histories, setHistories] = useState([]);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [pointsRes, profileRes] = await Promise.all([
                api.get("/points"),
                api.get("/profile"),
            ]);
            setHistories(pointsRes.data.data || []);
            setUser(profileRes.data);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    const totalEarned = histories.reduce(
        (sum, h) => sum + (h.points > 0 ? h.points : 0),
        0
    );

    if (loading) return <Loading />;

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-3">
                <Link to="/profile" className="text-slate-500 hover:text-slate-800 transition text-sm">
                    ← Profil
                </Link>
            </div>

            <div>
                <h1 className="text-2xl font-bold text-gray-800">Riwayat Poin</h1>
                <p className="text-gray-400 text-sm mt-1">
                    Semua aktivitas poin reward kamu
                </p>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl p-5 text-white shadow">
                    <p className="text-sm opacity-80">Poin Saat Ini</p>
                    <p className="text-3xl font-bold mt-1">
                        {user?.points?.toLocaleString("id-ID") || 0}
                    </p>
                    <p className="text-xs opacity-70 mt-1">⭐ Total aktif</p>
                </div>
                <div className="bg-gradient-to-br from-green-400 to-emerald-600 rounded-xl p-5 text-white shadow">
                    <p className="text-sm opacity-80">Total Diperoleh</p>
                    <p className="text-3xl font-bold mt-1">
                        {totalEarned.toLocaleString("id-ID")}
                    </p>
                    <p className="text-xs opacity-70 mt-1">🎁 Dari semua transaksi</p>
                </div>
            </div>

            {/* History list */}
            {histories.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 text-center">
                    <div className="text-6xl mb-4">⭐</div>
                    <h2 className="text-xl font-semibold text-gray-700 mb-2">
                        Belum Ada Riwayat Poin
                    </h2>
                    <p className="text-gray-400 mb-6">
                        Kamu akan mendapatkan poin setiap kali melakukan pembelian.
                    </p>
                    <Link
                        to="/books"
                        className="inline-block bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 transition font-medium"
                    >
                        Mulai Belanja
                    </Link>
                </div>
            ) : (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="px-5 py-4 border-b border-gray-50">
                        <h2 className="font-bold text-gray-800">Aktivitas Poin</h2>
                    </div>
                    <div className="divide-y divide-gray-50">
                        {histories.map((h, idx) => (
                            <div key={h.id || idx} className="flex items-center gap-4 px-5 py-4">
                                <div
                                    className={`w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0 ${
                                        h.points > 0
                                            ? "bg-green-100 text-green-600"
                                            : "bg-red-100 text-red-600"
                                    }`}
                                >
                                    {h.points > 0 ? "+" : "−"}
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-gray-800">
                                        {h.description || "Transaksi poin"}
                                    </p>
                                    <p className="text-xs text-gray-400 mt-0.5">
                                        {new Date(h.created_at).toLocaleDateString("id-ID", {
                                            day: "numeric",
                                            month: "long",
                                            year: "numeric",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        })}
                                    </p>
                                </div>
                                <div
                                    className={`font-bold text-base shrink-0 ${
                                        h.points > 0 ? "text-green-600" : "text-red-500"
                                    }`}
                                >
                                    {h.points > 0 ? "+" : ""}
                                    {h.points.toLocaleString("id-ID")} poin
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
