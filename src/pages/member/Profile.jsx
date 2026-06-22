import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axios";
import Swal from "sweetalert2";
import Loading from "../../components/Loading";

export default function Profile() {
    const [user, setUser] = useState(null);
    const [customer, setCustomer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        phone: "",
        address: "",
        birth_date: "",
    });

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            setLoading(true);
            const [userRes, customerRes] = await Promise.all([
                api.get("/profile"),
                api.get("/customer/profile"),
            ]);
            setUser(userRes.data);
            const cust = customerRes.data.data;
            setCustomer(cust);
            setForm({
                phone: cust?.phone || "",
                address: cust?.address || "",
                birth_date: cust?.birth_date || "",
            });
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            await api.put("/customer/profile", form);
            await Swal.fire({
                icon: "success",
                title: "Profil Diperbarui",
                text: "Data profil berhasil disimpan.",
                confirmButtonColor: "#4f46e5",
                timer: 2000,
                showConfirmButton: false,
            });
            setEditing(false);
            loadProfile();
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Gagal",
                text: error.response?.data?.message || "Gagal menyimpan profil",
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <Loading />;

    return (
        <div className="max-w-2xl mx-auto space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-800">Profil Saya</h1>
                <p className="text-gray-400 text-sm mt-1">Kelola informasi akun kamu</p>
            </div>

            {/* Avatar & basic info */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center gap-5">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                        {user?.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-gray-800">{user?.name}</h2>
                        <p className="text-gray-500 text-sm">{user?.email}</p>
                        <span className="inline-block mt-2 bg-indigo-100 text-indigo-700 text-xs font-semibold px-2.5 py-1 rounded-full capitalize">
                            {user?.role}
                        </span>
                    </div>
                </div>

                {/* Points banner */}
                <div className="mt-5 bg-gradient-to-r from-amber-400 to-orange-500 rounded-xl p-4 flex items-center justify-between text-white">
                    <div>
                        <p className="text-sm font-medium opacity-90">Poin Kamu</p>
                        <p className="text-3xl font-bold">{user?.points?.toLocaleString("id-ID") || 0}</p>
                    </div>
                    <div className="text-5xl opacity-30">⭐</div>
                </div>

                <div className="mt-3 flex justify-end">
                    <Link
                        to="/points"
                        className="text-indigo-600 text-sm font-medium hover:underline"
                    >
                        Lihat Riwayat Poin →
                    </Link>
                </div>
            </div>

            {/* Customer Detail */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-5">
                    <h3 className="font-bold text-gray-800">Informasi Personal</h3>
                    {!editing ? (
                        <button
                            onClick={() => setEditing(true)}
                            className="text-sm text-indigo-600 font-medium hover:underline"
                        >
                            ✏️ Edit
                        </button>
                    ) : (
                        <button
                            onClick={() => setEditing(false)}
                            className="text-sm text-gray-500 font-medium hover:underline"
                        >
                            Batal
                        </button>
                    )}
                </div>

                {!editing ? (
                    /* View mode */
                    <div className="space-y-4">
                        <InfoRow
                            icon="📞"
                            label="Nomor Telepon"
                            value={customer?.phone || "—"}
                        />
                        <InfoRow
                            icon="📍"
                            label="Alamat"
                            value={customer?.address || "—"}
                        />
                        <InfoRow
                            icon="🎂"
                            label="Tanggal Lahir"
                            value={
                                customer?.birth_date
                                    ? new Date(customer.birth_date).toLocaleDateString("id-ID", {
                                          day: "numeric",
                                          month: "long",
                                          year: "numeric",
                                      })
                                    : "—"
                            }
                        />
                    </div>
                ) : (
                    /* Edit mode */
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Nomor Telepon
                            </label>
                            <input
                                type="text"
                                value={form.phone}
                                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                placeholder="Contoh: 08123456789"
                                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Alamat
                            </label>
                            <textarea
                                value={form.address}
                                onChange={(e) => setForm({ ...form, address: e.target.value })}
                                rows={3}
                                placeholder="Alamat lengkap..."
                                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Tanggal Lahir
                            </label>
                            <input
                                type="date"
                                value={form.birth_date}
                                onChange={(e) => setForm({ ...form, birth_date: e.target.value })}
                                className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                            />
                        </div>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-xl transition disabled:opacity-60"
                        >
                            {saving ? "Menyimpan..." : "Simpan Perubahan"}
                        </button>
                    </div>
                )}
            </div>

            {/* Quick links */}
            <div className="grid grid-cols-2 gap-4">
                <Link
                    to="/orders"
                    className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-3 hover:border-indigo-300 transition"
                >
                    <span className="text-2xl">📦</span>
                    <div>
                        <p className="font-semibold text-gray-800 text-sm">Riwayat Order</p>
                        <p className="text-gray-400 text-xs">Lihat semua transaksi</p>
                    </div>
                </Link>
                <Link
                    to="/points"
                    className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex items-center gap-3 hover:border-amber-300 transition"
                >
                    <span className="text-2xl">⭐</span>
                    <div>
                        <p className="font-semibold text-gray-800 text-sm">Poin Saya</p>
                        <p className="text-gray-400 text-xs">Riwayat reward poin</p>
                    </div>
                </Link>
            </div>
        </div>
    );
}

function InfoRow({ icon, label, value }) {
    return (
        <div className="flex items-start gap-3">
            <span className="text-xl mt-0.5">{icon}</span>
            <div>
                <p className="text-xs text-gray-400 uppercase tracking-wide">{label}</p>
                <p className="text-gray-800 font-medium mt-0.5">{value}</p>
            </div>
        </div>
    );
}
