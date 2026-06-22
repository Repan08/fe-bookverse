import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import { BookOpen, Mail, Lock, ArrowRight, Loader2 } from "lucide-react";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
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
      const res = await api.post("/login", form);
      const { token, user } = res.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      if (user.role === "admin") {
        navigate("/", { replace: true });
      } else {
        navigate("/member", { replace: true });
      }
    } catch (err) {
      setError("Email atau password salah");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex">
      {/* Left panel: Cozy/elegant visual description */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-primary-deep p-16 text-[#FAF9F6] relative overflow-hidden">
        {/* Subtle decorative background shapes */}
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
            Jelajahi dunia lewat lembaran buku pilihan.
          </h1>
          <div className="border-l-2 border-accent-gold pl-4 my-6 italic text-[#FAF9F6]/80 text-base leading-relaxed">
            "A room without books is like a body without a soul."
            <span className="block text-xs mt-1 font-sans not-italic font-semibold text-accent-gold">— Marcus Tullius Cicero</span>
          </div>
        </div>

        <p className="text-[#FAF9F6]/50 text-xs relative z-10">© {new Date().getFullYear()} BookVerse Indonesia. All rights reserved.</p>
      </div>

      {/* Right panel: Login form */}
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
            <h2 className="text-3xl font-serif font-bold text-primary-deep tracking-tight mb-2">Selamat datang</h2>
            <p className="text-slate-500 text-sm">Masuk ke akun Anda untuk menjelajahi katalog & melakukan transaksi.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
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
                  Masuk Sekarang <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
            <p className="text-sm mt-3 text-center">
              Belum punya akun?{" "}
              <a href="/register" className="text-blue-600">
                Register
              </a>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}