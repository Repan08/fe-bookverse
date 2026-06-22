import { useEffect, useState } from "react";
import api from "../api/axios";
import Swal from "sweetalert2";
import Loading from "../components/Loading";

const ROLE_STYLE = {
    admin:  "bg-red-100 text-red-700 border-red-200",
    member: "bg-indigo-100 text-indigo-700 border-indigo-200",
};

const AVATAR_COLORS = [
    "from-indigo-500 to-purple-600",
    "from-pink-500 to-rose-600",
    "from-teal-500 to-emerald-600",
    "from-amber-500 to-orange-600",
    "from-blue-500 to-cyan-600",
    "from-violet-500 to-purple-600",
];

const emptyForm = { name: "", email: "", password: "", role: "member", points: 0 };

export default function Users() {
    const [users,    setUsers]    = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [search,   setSearch]   = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [loading,  setLoading]  = useState(true);

    // Modal state
    const [showModal, setShowModal] = useState(false);
    const [editTarget, setEditTarget] = useState(null); // null = create mode
    const [form,   setForm]   = useState(emptyForm);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    const currentUser = (() => {
        try { return JSON.parse(localStorage.getItem("user")); } catch { return null; }
    })();

    useEffect(() => { loadUsers(); }, []);

    useEffect(() => {
        let data = [...users];
        if (roleFilter !== "all") data = data.filter(u => u.role === roleFilter);
        if (search.trim()) {
            const q = search.toLowerCase();
            data = data.filter(u =>
                u.name?.toLowerCase().includes(q) ||
                u.email?.toLowerCase().includes(q)
            );
        }
        setFiltered(data);
    }, [users, search, roleFilter]);

    const loadUsers = async () => {
        try {
            setLoading(true);
            const res = await api.get("/users");
            setUsers(res.data.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    /* ── OPEN MODAL ── */
    const openCreate = () => {
        setEditTarget(null);
        setForm(emptyForm);
        setErrors({});
        setShowModal(true);
    };

    const openEdit = (user) => {
        setEditTarget(user);
        setForm({
            name:     user.name,
            email:    user.email,
            password: "",          // kosong = tidak ubah password
            role:     user.role,
            points:   user.points ?? 0,
        });
        setErrors({});
        setShowModal(true);
    };

    /* ── VALIDATE ── */
    const validate = () => {
        const e = {};
        if (!form.name.trim())  e.name  = "Nama wajib diisi";
        if (!form.email.trim()) e.email = "Email wajib diisi";
        else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Format email tidak valid";
        if (!editTarget) {
            // create: password wajib
            if (!form.password) e.password = "Password wajib diisi";
            else if (form.password.length < 6) e.password = "Password minimal 6 karakter";
        } else {
            // edit: password opsional, tapi kalau diisi harus >= 6
            if (form.password && form.password.length < 6) e.password = "Password minimal 6 karakter";
        }
        if (!form.role) e.role = "Role wajib dipilih";
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    /* ── SAVE ── */
    const handleSave = async () => {
        if (!validate()) return;
        setSaving(true);
        try {
            const payload = {
                name:   form.name,
                email:  form.email,
                role:   form.role,
                points: Number(form.points),
            };
            if (!editTarget) {
                payload.password = form.password;
                await api.post("/users", payload);
            } else {
                if (form.password) payload.password = form.password;
                await api.put(`/users/${editTarget.id}`, payload);
            }
            await Swal.fire({
                icon: "success",
                title: editTarget ? "User diperbarui!" : "User ditambahkan!",
                timer: 1500,
                showConfirmButton: false,
            });
            setShowModal(false);
            loadUsers();
        } catch (err) {
            const msg = err.response?.data?.message || "Terjadi kesalahan";
            // tangkap validation errors dari Laravel
            const laravelErrors = err.response?.data?.errors;
            if (laravelErrors) {
                const mapped = {};
                Object.entries(laravelErrors).forEach(([k, v]) => { mapped[k] = v[0]; });
                setErrors(mapped);
            } else {
                Swal.fire("Error", msg, "error");
            }
        } finally {
            setSaving(false);
        }
    };

    /* ── DELETE ── */
    const handleDelete = async (user) => {
        if (user.id === currentUser?.id) {
            Swal.fire("Tidak diizinkan", "Kamu tidak bisa menghapus akun sendiri.", "warning");
            return;
        }
        const ok = await Swal.fire({
            title: `Hapus user "${user.name}"?`,
            text: "Data user beserta riwayatnya akan dihapus permanen.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#ef4444",
            confirmButtonText: "Hapus",
            cancelButtonText: "Batal",
        });
        if (!ok.isConfirmed) return;
        try {
            await api.delete(`/users/${user.id}`);
            Swal.fire({ icon: "success", title: "User dihapus", timer: 1500, showConfirmButton: false });
            loadUsers();
        } catch (err) {
            Swal.fire("Error", err.response?.data?.message || "Gagal menghapus", "error");
        }
    };

    const countAdmin  = users.filter(u => u.role === "admin").length;
    const countMember = users.filter(u => u.role === "member").length;

    if (loading) return <Loading />;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Manajemen User</h1>
                    <p className="text-gray-400 text-sm mt-1">{users.length} user terdaftar</p>
                </div>
                <button
                    onClick={openCreate}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition"
                >
                    + Tambah User
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-xl p-5 text-white shadow relative overflow-hidden">
                    <p className="text-sm opacity-80">Total User</p>
                    <p className="text-4xl font-bold mt-1">{users.length}</p>
                    <div className="absolute bottom-1 right-3 text-5xl opacity-20">👤</div>
                </div>
                <div className="bg-gradient-to-br from-red-500 to-rose-700 rounded-xl p-5 text-white shadow relative overflow-hidden">
                    <p className="text-sm opacity-80">Admin</p>
                    <p className="text-4xl font-bold mt-1">{countAdmin}</p>
                    <div className="absolute bottom-1 right-3 text-5xl opacity-20">🛡️</div>
                </div>
                <div className="bg-gradient-to-br from-green-500 to-emerald-700 rounded-xl p-5 text-white shadow relative overflow-hidden">
                    <p className="text-sm opacity-80">Member</p>
                    <p className="text-4xl font-bold mt-1">{countMember}</p>
                    <div className="absolute bottom-1 right-3 text-5xl opacity-20">👥</div>
                </div>
            </div>

            {/* Filter & Search */}
            <div className="flex flex-col sm:flex-row gap-3">
                <input
                    type="text"
                    placeholder="Cari nama atau email..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="flex-1 border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
                <select
                    value={roleFilter}
                    onChange={e => setRoleFilter(e.target.value)}
                    className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                >
                    <option value="all">Semua Role</option>
                    <option value="admin">Admin</option>
                    <option value="member">Member</option>
                </select>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wide border-b border-gray-100">
                                <th className="px-5 py-3.5 text-left">User</th>
                                <th className="px-5 py-3.5 text-left">Email</th>
                                <th className="px-5 py-3.5 text-center">Role</th>
                                <th className="px-5 py-3.5 text-center">Poin</th>
                                <th className="px-5 py-3.5 text-left">Bergabung</th>
                                <th className="px-5 py-3.5 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {filtered.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="text-center py-16 text-gray-400">
                                        <div className="text-4xl mb-2">👤</div>
                                        Tidak ada user ditemukan.
                                    </td>
                                </tr>
                            ) : filtered.map((user, idx) => (
                                <tr key={user.id}
                                    className={`hover:bg-gray-50 transition ${user.id === currentUser?.id ? "bg-indigo-50/40" : ""}`}
                                >
                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`w-9 h-9 rounded-full bg-gradient-to-br ${AVATAR_COLORS[idx % AVATAR_COLORS.length]} flex items-center justify-center text-white font-bold text-sm shrink-0`}>
                                                {user.name?.[0]?.toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-800">
                                                    {user.name}
                                                    {user.id === currentUser?.id && (
                                                        <span className="ml-2 text-xs text-indigo-500 font-normal">(Kamu)</span>
                                                    )}
                                                </p>
                                                <p className="text-xs text-gray-400">ID #{user.id}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-5 py-4 text-gray-600">{user.email}</td>
                                    <td className="px-5 py-4 text-center">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${ROLE_STYLE[user.role] || "bg-gray-100 text-gray-600"}`}>
                                            {user.role === "admin" ? "🛡️" : "👤"} {user.role}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-center">
                                        <span className="inline-flex items-center gap-1 text-amber-600 font-semibold text-sm">
                                            ⭐ {Number(user.points || 0).toLocaleString("id-ID")}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4 text-gray-500 text-xs">
                                        {new Date(user.created_at).toLocaleDateString("id-ID", {
                                            day: "numeric", month: "short", year: "numeric"
                                        })}
                                    </td>
                                    <td className="px-5 py-4">
                                        <div className="flex items-center justify-center gap-1.5">
                                            <button
                                                onClick={() => openEdit(user)}
                                                className="px-3 py-1.5 text-xs bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 transition font-medium"
                                            >
                                                ✏️ Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(user)}
                                                disabled={user.id === currentUser?.id}
                                                className="px-3 py-1.5 text-xs bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition font-medium disabled:opacity-40 disabled:cursor-not-allowed"
                                            >
                                                🗑️ Hapus
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="px-5 py-3 border-t border-gray-50 bg-gray-50 text-xs text-gray-400">
                    Menampilkan {filtered.length} dari {users.length} user
                </div>
            </div>

            {/* ── MODAL ── */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <div
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                        onClick={() => setShowModal(false)}
                    />

                    {/* Panel */}
                    <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md z-10">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
                            <h2 className="text-lg font-bold text-gray-800">
                                {editTarget ? "Edit User" : "Tambah User Baru"}
                            </h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="text-gray-400 hover:text-gray-600 text-xl leading-none"
                            >
                                ×
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="px-6 py-5 space-y-4">
                            {/* Name */}
                            <FormField label="Nama Lengkap" error={errors.name}>
                                <input
                                    type="text"
                                    placeholder="Masukkan nama lengkap"
                                    value={form.name}
                                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                    className={inputCls(errors.name)}
                                />
                            </FormField>

                            {/* Email */}
                            <FormField label="Email" error={errors.email}>
                                <input
                                    type="email"
                                    placeholder="contoh@email.com"
                                    value={form.email}
                                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                    className={inputCls(errors.email)}
                                />
                            </FormField>

                            {/* Password */}
                            <FormField
                                label={editTarget ? "Password Baru (kosongkan jika tidak diubah)" : "Password"}
                                error={errors.password}
                            >
                                <input
                                    type="password"
                                    placeholder={editTarget ? "Biarkan kosong jika tidak diubah" : "Min. 6 karakter"}
                                    value={form.password}
                                    onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                                    className={inputCls(errors.password)}
                                />
                            </FormField>

                            {/* Role */}
                            <FormField label="Role" error={errors.role}>
                                <select
                                    value={form.role}
                                    onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                                    className={inputCls(errors.role)}
                                >
                                    <option value="member">👤 Member</option>
                                    <option value="admin">🛡️ Admin</option>
                                </select>
                            </FormField>

                            {/* Points (edit only) */}
                            {editTarget && (
                                <FormField label="Poin">
                                    <input
                                        type="number"
                                        min="0"
                                        value={form.points}
                                        onChange={e => setForm(f => ({ ...f, points: e.target.value }))}
                                        className={inputCls()}
                                    />
                                </FormField>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="flex gap-3 px-6 py-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
                            <button
                                onClick={handleSave}
                                disabled={saving}
                                className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white text-sm font-semibold py-2.5 rounded-xl transition"
                            >
                                {saving && (
                                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                                    </svg>
                                )}
                                {saving ? "Menyimpan..." : editTarget ? "Update User" : "Tambah User"}
                            </button>
                            <button
                                onClick={() => setShowModal(false)}
                                className="px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-200 rounded-xl transition"
                            >
                                Batal
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function FormField({ label, error, children }) {
    return (
        <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
                {label}
            </label>
            {children}
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    );
}

function inputCls(error) {
    return `w-full border ${error ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50"} rounded-xl px-3.5 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:bg-white transition`;
}
