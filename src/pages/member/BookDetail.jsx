import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import Swal from "sweetalert2";
import Loading from "../../components/Loading";
import {
  ArrowLeft, PenLine, Building2, Tag, BookOpen,
  ShoppingCart, Eye, Minus, Plus, CheckCircle,
  AlertCircle, XCircle, Star, Pencil, Loader2,
  Package
} from "lucide-react";

export default function BookDetail() {
  const { id }     = useParams();
  const navigate   = useNavigate();

  const [book,    setBook]    = useState(null);
  const [qty,     setQty]     = useState(1);
  const [adding,  setAdding]  = useState(false);
  const [loading, setLoading] = useState(true);

  const user     = (() => { try { return JSON.parse(localStorage.getItem("user")); } catch { return null; } })();
  const isMember = user?.role === "member";
  const isAdmin  = user?.role === "admin";

  useEffect(() => { loadBook(); }, []);

  const loadBook = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/books/${id}`);
      setBook(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleQtyChange = (val) => {
    const parsed = parseInt(val);
    if (isNaN(parsed) || parsed < 1) setQty(1);
    else if (parsed > book.stock)    setQty(book.stock);
    else                              setQty(parsed);
  };

  const addToCart = async () => {
    if (qty < 1 || qty > book.stock) return;
    try {
      setAdding(true);
      await api.post("/cart/add", { book_id: book.id, qty: parseInt(qty) });
      const result = await Swal.fire({
        icon: "success",
        title: "Ditambahkan ke Keranjang!",
        text: `${book.title} (${qty}×) berhasil ditambahkan.`,
        showCancelButton: true,
        confirmButtonText: "Lanjut Belanja",
        cancelButtonText: "Buka Keranjang",
        confirmButtonColor: "#0F2C59",
        cancelButtonColor: "#cda052",
      });
      if (result.dismiss === Swal.DismissReason.cancel) navigate("/cart");
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Gagal",
        text: err.response?.data?.message || "Gagal menambahkan ke keranjang",
      });
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <Loading />;
  if (!book) return (
    <div className="flex flex-col items-center justify-center py-24 text-slate-400">
      <BookOpen size={48} strokeWidth={1} className="mb-4 text-slate-300" />
      <p className="font-serif text-lg font-semibold text-slate-600">Buku tidak ditemukan</p>
    </div>
  );

  const stockStatus = book.stock === 0
    ? { label: "Stok Habis",       cls: "bg-red-100 text-red-600 border-red-200",           Icon: XCircle }
    : book.stock <= 5
    ? { label: `Sisa ${book.stock}`, cls: "bg-amber-100 text-amber-700 border-amber-200",   Icon: AlertCircle }
    : { label: `${book.stock} Tersedia`, cls: "bg-emerald-100 text-emerald-700 border-emerald-200", Icon: CheckCircle };

  const pointsEarned = Math.floor(Number(book.price) / 10000);

  return (
    <div className="max-w-5xl mx-auto space-y-6">

      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-2 text-slate-500 hover:text-primary-deep transition text-sm font-semibold group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
        Kembali ke Katalog
      </button>

      {/* Main Card */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/70 overflow-hidden">
        <div className="flex flex-col lg:flex-row">

          {/* ─── Left: Cover ─────────────────────────────────────── */}
          <div className="lg:w-80 shrink-0 bg-gradient-to-br from-primary-light via-slate-100 to-slate-200 flex flex-col items-center justify-center p-10 min-h-[380px] relative">
            {/* Decorative circle */}
            <div className="absolute top-0 right-0 w-40 h-40 bg-accent-gold/10 rounded-full -translate-y-16 translate-x-16 blur-2xl pointer-events-none" />

            {book.cover_url ? (
              <img
                src={book.cover_url}
                alt={book.title}
                className="w-44 h-60 object-cover rounded-2xl shadow-2xl relative z-10"
              />
            ) : (
              <div className="w-44 h-60 bg-gradient-to-br from-primary-deep to-indigo-700 rounded-2xl shadow-2xl flex flex-col items-center justify-center relative z-10">
                <BookOpen size={52} strokeWidth={1} className="text-white/60" />
                <p className="text-white/40 text-xs mt-2 font-medium">No Cover</p>
              </div>
            )}

            {/* Category badge under cover */}
            <span className="mt-5 inline-flex items-center gap-1.5 bg-primary-deep text-white text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full shadow relative z-10">
              <Tag size={10} /> {book.category?.name || "Umum"}
            </span>
          </div>

          {/* ─── Right: Info ─────────────────────────────────────── */}
          <div className="flex-1 p-8 lg:p-10 flex flex-col gap-6">

            {/* Title & Stock */}
            <div>
              <div className="flex items-start justify-between gap-4 mb-2">
                <h1 className="text-2xl font-serif font-bold text-slate-900 leading-snug">
                  {book.title}
                </h1>
                <span className={`shrink-0 inline-flex items-center gap-1.5 text-xs font-semibold border px-2.5 py-1 rounded-full mt-1 ${stockStatus.cls}`}>
                  <stockStatus.Icon size={11} strokeWidth={2.5} />
                  {stockStatus.label}
                </span>
              </div>
            </div>

            {/* Meta Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InfoRow icon={PenLine}   label="Penulis"   value={book.author?.name    || "—"} />
              <InfoRow icon={Building2} label="Penerbit"  value={book.publisher?.name || "—"} />
              <InfoRow icon={Package}   label="ISBN"      value={book.isbn            || "—"} />
              <InfoRow icon={BookOpen}  label="Halaman"   value={book.pages ? `${book.pages} hlm` : "—"} />
            </div>

            {/* Divider */}
            <div className="h-px bg-slate-100" />

            {/* Price + Points */}
            <div className="flex items-end gap-4">
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Harga</p>
                <p className="text-4xl font-serif font-bold text-accent-crimson">
                  Rp {Number(book.price).toLocaleString("id-ID")}
                </p>
              </div>
              {pointsEarned > 0 && (
                <div className="mb-1 flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold px-3 py-2 rounded-xl">
                  <Star size={13} className="fill-accent-gold text-accent-gold" />
                  +{pointsEarned} poin belanja
                </div>
              )}
            </div>

            {/* Description */}
            {book.description && (
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Deskripsi</p>
                <p className="text-slate-600 text-sm leading-relaxed">{book.description}</p>
              </div>
            )}

            {/* ── MEMBER: Add to Cart ── */}
            {isMember && (
              <div className="pt-2 space-y-4">
                {/* Qty Selector */}
                <div className="flex items-center gap-4">
                  <p className="text-sm font-semibold text-slate-600">Jumlah:</p>
                  <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                    <button
                      onClick={() => setQty(q => Math.max(1, q - 1))}
                      disabled={qty <= 1}
                      className="px-3.5 py-2.5 text-slate-600 hover:bg-primary-light hover:text-primary-deep disabled:opacity-40 disabled:cursor-not-allowed transition"
                    >
                      <Minus size={14} />
                    </button>
                    <input
                      type="number"
                      min="1"
                      max={book.stock}
                      value={qty}
                      onChange={e => handleQtyChange(e.target.value)}
                      className="w-14 text-center py-2.5 text-sm font-bold text-slate-800 border-x border-slate-200 focus:outline-none"
                    />
                    <button
                      onClick={() => setQty(q => Math.min(book.stock, q + 1))}
                      disabled={qty >= book.stock}
                      className="px-3.5 py-2.5 text-slate-600 hover:bg-primary-light hover:text-primary-deep disabled:opacity-40 disabled:cursor-not-allowed transition"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                  <p className="text-xs text-slate-400">
                    Maks. <span className="font-semibold text-slate-600">{book.stock}</span>
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={addToCart}
                    disabled={adding || book.stock === 0}
                    className="flex-1 flex items-center justify-center gap-2 bg-primary-deep hover:opacity-90 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition text-sm shadow-sm"
                  >
                    {adding ? (
                      <><Loader2 size={15} className="animate-spin" /> Menambahkan...</>
                    ) : book.stock === 0 ? (
                      <><XCircle size={15} /> Stok Habis</>
                    ) : (
                      <><ShoppingCart size={15} /> Tambah ke Keranjang</>
                    )}
                  </button>
                  <button
                    onClick={() => navigate("/cart")}
                    className="flex items-center gap-2 px-5 py-3 border border-slate-200 text-slate-700 font-semibold rounded-xl hover:border-accent-gold hover:text-primary-deep transition text-sm"
                  >
                    <Eye size={15} /> Keranjang
                  </button>
                </div>
              </div>
            )}

            {/* ── ADMIN: Edit Button ── */}
            {isAdmin && (
              <div className="pt-2 flex gap-3">
                <button
                  onClick={() => navigate(`/books/edit/${book.id}`)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-50 text-amber-700 font-semibold rounded-xl hover:bg-amber-100 border border-amber-200 transition text-sm"
                >
                  <Pencil size={14} /> Edit Buku
                </button>
                <button
                  onClick={() => navigate("/books")}
                  className="inline-flex items-center gap-2 px-5 py-2.5 border border-slate-200 text-slate-600 font-semibold rounded-xl hover:bg-slate-50 transition text-sm"
                >
                  <ArrowLeft size={14} /> Kembali
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Extra Info Card */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Kategori",  value: book.category?.name    || "—", Icon: Tag },
          { label: "Penulis",   value: book.author?.name      || "—", Icon: PenLine },
          { label: "Penerbit",  value: book.publisher?.name   || "—", Icon: Building2 },
          { label: "Stok",      value: `${book.stock} unit`,          Icon: Package },
        ].map(({ label, value, Icon }) => (
          <div key={label} className="bg-white rounded-2xl border border-slate-200/70 shadow-sm p-4 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary-light flex items-center justify-center shrink-0">
              <Icon size={15} className="text-primary-deep" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
              <p className="text-sm font-semibold text-slate-800 truncate">{value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function InfoRow({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2.5">
      <div className="w-8 h-8 rounded-lg bg-primary-light flex items-center justify-center shrink-0 mt-0.5">
        <Icon size={13} className="text-primary-deep" />
      </div>
      <div>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
        <p className="font-semibold text-slate-700 text-sm mt-0.5">{value}</p>
      </div>
    </div>
  );
}
