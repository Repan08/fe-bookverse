import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../api/axios";
import { BookOpen, Mail, Lock, User, ArrowRight, Loader2 } from "lucide-react";

export default function Register() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        return () => {
            setLoading(false);
            setError("");
        };
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            await api.post("/register", form);
            navigate("/login", { replace: true });
        } catch (err) {
            setError("Gagal melakukan registrasi");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#FAF9F6] flex">
            {/* Left panel */}
            <div className="hidden lg:flex flex-col justify-between w-1/2 bg-primary-deep p-16 text-[#FAF9F6] relative overflow-hidden">
                {/* Decorative background shapes */}
                <div className="absolute -top-40 -left-40 w-96 h-96 bg-accent-gold/10 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-accent-crimson/10 rounded-full blur-3xl"></div>

                <div className="flex items-center gap-3 relative z-10">
                    <div className="bg-[#FAF9F6]/10 p-2 rounded-xl border border-[#FAF9F6]/20">
                        <BookOpen className="w-6 h-6 text-accent-gold" strokeWidth={1.5} />
                    </div>
                    <span className="font-serif font-bold text-xl tracking-wide text-accent-gold">BookVerse</span>
                </div>

                <div className="max-w-md relative z-10">
                    <p className="text-sm font-semibold tracking-widest text-accent-gold uppercase mb-3">Independent Bookshop</p>
                    <h1 className="text-4xl font-serif font-bold leading-tight mb-6 tracking-wide">
                        Mulai perjalanan membaca Anda bersama kami.
                    </h1>
                    <div className="border-l-2 border-accent-gold pl-4 my-6 italic text-[#FAF9F6]/80 text-base leading-relaxed">
                        "So many books, so little time."
                        <span className="block text-xs mt-1 font-sans not-italic font-semibold text-accent-gold">— Frank Zappa</span>
                    </div>
                </div>

                <p className="text-[#FAF9F6]/50 text-xs relative z-10">© {new Date().getFullYear()} BookVerse Indonesia. All rights reserved.</p>
            </div>

            {/* Right panel: Register form */}
            <div className="flex-1 flex items-center justify-center p-8 lg:p-16 relative">
                <div className="w-full max-w-sm">
                    {/* Logo for mobile view */}
                    <div className="flex items-center gap-2 mb-8 lg:hidden">
                        <div className="bg-primary-deep p-2 rounded-xl">
                            <BookOpen className="w-5 h-5 text-accent-gold" strokeWidth={1.8} />
                        </div>
                        <span className="font-serif font-bold text-xl tracking-wide text-primary-deep">BookVerse</span>
                    </div>

                    <div className="mb-8">
                        <h2 className="text-3xl font-serif font-bold text-primary-deep tracking-tight mb-2">Buat Akun Baru</h2>
                        <p className="text-slate-500 text-sm">Daftar untuk mulai menjelajahi dan membeli buku pilihan.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Nama Lengkap</label>
                            <div className="relative">
                                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder="Nama Lengkap"
                                    required
                                    className="w-full bg-white border border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-gold focus:border-transparent transition"
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Alamat Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="email"
                                    placeholder="nama@email.com"
                                    required
                                    className="w-full bg-white border border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-gold focus:border-transparent transition"
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Kata Sandi</label>
                            <div className="relative">
                                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    required
                                    className="w-full bg-white border border-slate-200 text-slate-800 placeholder:text-slate-400 rounded-xl pl-11 pr-4 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-gold focus:border-transparent transition"
                                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                                />
                            </div>
                        </div>

                        {error && (
                            <p className="text-accent-crimson text-xs bg-red-50 border border-red-100 rounded-xl px-3 py-3 font-medium">
                                ⚠️ {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full flex items-center justify-center gap-2 bg-primary-deep hover:bg-opacity-95 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold rounded-xl py-3.5 text-sm transition shadow-md hover:shadow-lg active:scale-[0.98]"
                        >
                            {loading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <>
                                    Daftar Sekarang <ArrowRight className="w-4 h-4" />
                                </>
                            )}
                        </button>

                        <p className="text-sm mt-3 text-center">
                            Sudah punya akun?{" "}
                            <Link to="/login" className="text-blue-600 font-semibold">
                                Login
                            </Link>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}