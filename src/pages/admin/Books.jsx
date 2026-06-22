import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import Swal from "sweetalert2";
import Loading from "../../components/Loading";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  BookOpen, Search, FileSpreadsheet, FileText, Plus,
  Tag, PenLine, Building2, Star, ChevronRight,
  CheckCircle, AlertCircle, XCircle, Pencil, Trash2,
  ShoppingCart, Image
} from "lucide-react";

// ─── Member: Book Card ───────────────────────────────────────────────────────
function BookCard({ book }) {
  const navigate = useNavigate();
  const pointsEarned = Math.floor(Number(book.price) / 10000);

  const stockStatus =
    book.stock === 0
      ? { label: "Habis",            cls: "bg-red-100 text-red-600 border-red-200",         Icon: XCircle,       iconCls: "text-red-500" }
      : book.stock <= 5
      ? { label: `Sisa ${book.stock}`, cls: "bg-amber-100 text-amber-700 border-amber-200", Icon: AlertCircle,   iconCls: "text-amber-500" }
      : { label: "Tersedia",         cls: "bg-emerald-100 text-emerald-700 border-emerald-200", Icon: CheckCircle, iconCls: "text-emerald-500" };

  return (
    <div
      onClick={() => navigate(`/books/${book.id}`)}
      className="group bg-white rounded-2xl border border-slate-200/70 shadow-sm hover:shadow-lg hover:border-accent-gold/40 transition-all duration-300 cursor-pointer overflow-hidden"
    >
      {/* Book Cover */}
      <div className="relative h-56 bg-gradient-to-br from-primary-light to-slate-100 flex items-center justify-center overflow-hidden">
        {book.cover_url ? (
          <img
            src={book.cover_url}
            alt={book.title}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="flex flex-col items-center gap-2 text-slate-300">
            <BookOpen size={48} strokeWidth={1} />
            <span className="text-xs font-medium">No Cover</span>
          </div>
        )}
        {/* Category Badge */}
        <span className="absolute top-3 left-3 bg-primary-deep text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1">
          <Tag size={9} /> {book.category?.name || "Umum"}
        </span>
        {/* Stock Badge */}
        <span className={`absolute top-3 right-3 text-[10px] font-semibold border px-2 py-0.5 rounded-full flex items-center gap-1 ${stockStatus.cls}`}>
          <stockStatus.Icon size={9} /> {stockStatus.label}
        </span>
      </div>

      {/* Book Info */}
      <div className="p-4">
        <h3 className="font-serif font-semibold text-slate-800 text-sm leading-snug line-clamp-2 mb-1 group-hover:text-primary-deep transition-colors">
          {book.title}
        </h3>
        <p className="text-xs text-slate-400 font-medium mb-3 truncate flex items-center gap-1">
          <PenLine size={10} /> {book.author?.name || "—"}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100">
          <div>
            <p className="text-base font-bold text-accent-crimson leading-tight">
              Rp {Number(book.price).toLocaleString("id-ID")}
            </p>
            {pointsEarned > 0 && (
              <p className="text-[10px] text-accent-gold font-semibold mt-0.5 flex items-center gap-0.5">
                <Star size={9} className="fill-accent-gold" /> +{pointsEarned} poin
              </p>
            )}
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); navigate(`/books/${book.id}`); }}
            className="flex items-center gap-1 text-xs font-semibold text-primary-deep bg-primary-light hover:bg-primary-deep hover:text-white px-3 py-1.5 rounded-lg transition-all"
          >
            Detail <ChevronRight size={11} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Books() {
  const [books,       setBooks]       = useState([]);
  const [search,      setSearch]      = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage,    setLastPage]    = useState(1);
  const [total,       setTotal]       = useState(0);
  const [loading,     setLoading]     = useState(true);
  const [user,        setUser]        = useState(null);

  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) setUser(JSON.parse(stored));
    getBooks();
  }, []);

  const getBooks = async (page = 1) => {
    try {
      setLoading(true);
      const res = await api.get(`/books?page=${page}`);
      const data = res.data.data;
      setBooks(data.data);
      setCurrentPage(data.current_page);
      setLastPage(data.last_page);
      setTotal(data.total);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const deleteBook = async (id, title) => {
    const ok = await Swal.fire({
      title: `Hapus "${title}"?`,
      text: "Data yang dihapus tidak bisa dikembalikan.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#8C1D40",
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
    });
    if (!ok.isConfirmed) return;
    try {
      await api.delete(`/books/${id}`);
      Swal.fire({ icon: "success", title: "Buku dihapus", timer: 1500, showConfirmButton: false });
      getBooks(currentPage);
    } catch {
      Swal.fire("Error", "Gagal menghapus buku", "error");
    }
  };

  // ─── Fetch semua buku (tanpa paginasi) untuk export ──────────────────────
  const fetchAllBooks = async () => {
    try {
      const res = await api.get("/books?per_page=9999");
      const data = res.data.data;
      // Bisa berupa array langsung atau paginasi
      return Array.isArray(data) ? data : (data.data || []);
    } catch (err) {
      console.error(err);
      return [];
    }
  };

  const exportExcel = async () => {
    Swal.fire({ title: "Menyiapkan data...", allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    const allBooks = await fetchAllBooks();
    Swal.close();

    if (!allBooks.length) { Swal.fire("Info", "Tidak ada data buku.", "info"); return; }

    // Header row
    const rows = allBooks.map((b, i) => ({
      No:        i + 1,
      ID:        b.id,
      Judul:     b.title,
      Kategori:  b.category?.name  || "-",
      Penulis:   b.author?.name    || "-",
      Penerbit:  b.publisher?.name || "-",
      "Harga (Rp)": Number(b.price),
      Stok:      b.stock,
    }));

    const ws = XLSX.utils.json_to_sheet(rows);

    // Set column widths
    ws["!cols"] = [
      { wch: 5  },  // No
      { wch: 6  },  // ID
      { wch: 40 },  // Judul
      { wch: 18 },  // Kategori
      { wch: 22 },  // Penulis
      { wch: 22 },  // Penerbit
      { wch: 15 },  // Harga
      { wch: 8  },  // Stok
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Daftar Buku");
    const buf = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(
      new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }),
      `BookVerse_Buku_${new Date().toISOString().slice(0,10)}.xlsx`
    );
  };

  const exportPDF = async () => {
    Swal.fire({ title: "Menyiapkan data...", allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    const allBooks = await fetchAllBooks();
    Swal.close();

    if (!allBooks.length) { Swal.fire("Info", "Tidak ada data buku.", "info"); return; }

    const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
    const W = doc.internal.pageSize.getWidth();   // 297
    const H = doc.internal.pageSize.getHeight();  // 210

    // ═══════════════════════════════════════════════════
    //  HEADER SECTION
    // ═══════════════════════════════════════════════════

    // Navy background
    doc.setFillColor(15, 44, 89);
    doc.rect(0, 0, W, 38, "F");

    // Gold accent bar (left stripe)
    doc.setFillColor(205, 160, 82);
    doc.rect(0, 0, 5, 38, "F");

    // BookVerse wordmark
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(205, 160, 82);
    doc.text("BOOK", 14, 18);
    doc.setTextColor(255, 255, 255);
    doc.text("VERSE", 38, 18);

    // Report subtitle
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(200, 210, 230);
    doc.text("Laporan Inventaris Buku", 14, 26);

    // Right: date + total info box
    doc.setFillColor(255, 255, 255, 0.1);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(205, 160, 82);
    doc.text("Total Judul", W - 14, 14, { align: "right" });
    doc.setFontSize(20);
    doc.setTextColor(255, 255, 255);
    doc.text(String(allBooks.length), W - 14, 26, { align: "right" });
    doc.setFontSize(7.5);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(200, 210, 230);
    doc.text(
      `Dicetak: ${new Date().toLocaleDateString("id-ID", { day:"numeric", month:"long", year:"numeric" })}`,
      W - 14, 34, { align: "right" }
    );

    // ═══════════════════════════════════════════════════
    //  SUMMARY STATS ROW
    // ═══════════════════════════════════════════════════
    const totalStok  = allBooks.reduce((s, b) => s + Number(b.stock || 0), 0);
    const habis      = allBooks.filter(b => b.stock === 0).length;
    const menipis    = allBooks.filter(b => b.stock > 0 && b.stock <= 5).length;
    const avgPrice   = allBooks.reduce((s, b) => s + Number(b.price || 0), 0) / allBooks.length;
    const categories = [...new Set(allBooks.map(b => b.category?.name).filter(Boolean))].length;

    const stats = [
      { label: "Total Stok",   value: totalStok.toLocaleString("id-ID"),                color: [15, 44, 89] },
      { label: "Stok Habis",   value: habis,                                              color: [140, 29, 64] },
      { label: "Stok Menipis", value: menipis,                                            color: [180, 120, 0] },
      { label: "Kategori",     value: categories,                                         color: [20, 120, 80] },
      { label: "Rata-rata Harga", value: "Rp " + Math.round(avgPrice).toLocaleString("id-ID"), color: [60, 80, 160] },
    ];

    const boxW = (W - 28 - (stats.length - 1) * 4) / stats.length;
    stats.forEach((s, i) => {
      const x = 14 + i * (boxW + 4);
      doc.setFillColor(...s.color);
      doc.roundedRect(x, 42, boxW, 16, 2, 2, "F");
      doc.setFontSize(7);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(200, 210, 230);
      doc.text(s.label, x + boxW / 2, 47, { align: "center" });
      doc.setFontSize(10);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(255, 255, 255);
      doc.text(String(s.value), x + boxW / 2, 54, { align: "center" });
    });

    // ═══════════════════════════════════════════════════
    //  DATA TABLE
    // ═══════════════════════════════════════════════════
    autoTable(doc, {
      startY: 62,
      margin: { left: 14, right: 14 },
      head: [["No", "Judul Buku", "Kategori", "Penulis", "Penerbit", "Harga (Rp)", "Stok"]],
      body: allBooks.map((b, i) => [
        i + 1,
        b.title,
        b.category?.name  || "-",
        b.author?.name    || "-",
        b.publisher?.name || "-",
        "Rp " + Number(b.price).toLocaleString("id-ID"),
        b.stock,
      ]),
      headStyles: {
        fillColor: [15, 44, 89],
        textColor: [205, 160, 82],
        fontStyle: "bold",
        fontSize: 8,
        halign: "center",
        cellPadding: { top: 4, bottom: 4, left: 3, right: 3 },
      },
      bodyStyles: {
        fontSize: 7.5,
        cellPadding: { top: 3, bottom: 3, left: 3, right: 3 },
        textColor: [40, 40, 60],
      },
      alternateRowStyles: { fillColor: [247, 249, 252] },
      columnStyles: {
        0: { halign: "center", cellWidth: 10,  fontStyle: "bold", textColor: [120, 130, 150] },
        1: { cellWidth: 68 },
        2: { cellWidth: 28, textColor: [15, 44, 89] },
        3: { cellWidth: 34 },
        4: { cellWidth: 34 },
        5: { halign: "right", cellWidth: 33, fontStyle: "bold", textColor: [140, 29, 64] },
        6: { halign: "center", cellWidth: 14 },
      },
      // Color-code stock column
      didParseCell: (data) => {
        if (data.section === "body" && data.column.index === 6) {
          const stock = allBooks[data.row.index]?.stock ?? 0;
          if (stock === 0) {
            data.cell.styles.fillColor = [255, 235, 238];
            data.cell.styles.textColor = [140, 29, 64];
            data.cell.styles.fontStyle = "bold";
          } else if (stock <= 5) {
            data.cell.styles.fillColor = [255, 248, 225];
            data.cell.styles.textColor = [146, 100, 0];
            data.cell.styles.fontStyle = "bold";
          } else {
            data.cell.styles.fillColor = [232, 255, 243];
            data.cell.styles.textColor = [20, 120, 60];
            data.cell.styles.fontStyle = "bold";
          }
        }
      },
      // Footer per halaman
      didDrawPage: (data) => {
        const totalPages = doc.internal.getNumberOfPages();
        // Footer bar
        doc.setFillColor(240, 243, 248);
        doc.rect(0, H - 11, W, 11, "F");
        // Gold left accent
        doc.setFillColor(205, 160, 82);
        doc.rect(0, H - 11, 5, 11, "F");
        // Footer text
        doc.setFontSize(6.5);
        doc.setFont("helvetica", "bold");
        doc.setTextColor(15, 44, 89);
        doc.text("BOOKVERSE", 9, H - 4.5);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(120, 130, 150);
        doc.text("Toko Buku Terpercaya", 30, H - 4.5);
        doc.text(
          `Halaman ${data.pageNumber} dari ${totalPages}`,
          W - 14, H - 4.5, { align: "right" }
        );
      },
    });

    doc.save(`BookVerse_Buku_${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  const filtered = books.filter((b) =>
    b.title.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <Loading />;

  const isAdmin = user?.role === "admin";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-primary-deep">
            {isAdmin ? "Manajemen Buku" : "Katalog Buku"}
          </h1>
          <p className="text-slate-400 text-sm mt-1 font-sans">
            {isAdmin ? `${total} judul buku terdaftar di sistem` : `${total} judul buku tersedia untuk Anda`}
          </p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {isAdmin && (
            <>
              <button onClick={exportExcel}
                className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-2 rounded-lg transition">
                <FileSpreadsheet size={13} /> Excel
              </button>
              <button onClick={exportPDF}
                className="flex items-center gap-1.5 bg-accent-crimson hover:opacity-90 text-white text-xs font-semibold px-3 py-2 rounded-lg transition">
                <FileText size={13} /> PDF
              </button>
              <Link to="/books/create"
                className="flex items-center gap-1.5 bg-primary-deep hover:opacity-90 text-white text-xs font-semibold px-4 py-2 rounded-lg transition">
                <Plus size={13} /> Tambah Buku
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Search */}
      <div className="relative w-full sm:w-80">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
        <input
          type="text"
          placeholder={isAdmin ? "Cari judul buku..." : "Cari buku favoritmu..."}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent-gold/50 text-slate-800 placeholder:text-slate-400"
        />
      </div>

      {/* ═══ ADMIN: Table View ═══ */}
      {isAdmin && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200/70 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider border-b border-slate-100">
                  <th className="px-5 py-4 text-left">Cover</th>
                  <th className="px-5 py-4 text-left">Judul</th>
                  <th className="px-5 py-4 text-left">Kategori</th>
                  <th className="px-5 py-4 text-left">Penulis</th>
                  <th className="px-5 py-4 text-right">Harga</th>
                  <th className="px-5 py-4 text-center">Stok</th>
                  <th className="px-5 py-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-16 text-slate-400">
                      <BookOpen size={40} strokeWidth={1} className="mx-auto mb-2 text-slate-300" />
                      Tidak ada buku ditemukan.
                    </td>
                  </tr>
                ) : filtered.map((book) => (
                  <tr key={book.id} className="hover:bg-slate-50/60 transition">
                    <td className="px-5 py-3">
                      {book.cover_url ? (
                        <img src={book.cover_url} alt={book.title}
                          className="w-10 h-14 object-cover rounded-lg shadow-sm" />
                      ) : (
                        <div className="w-10 h-14 bg-gradient-to-br from-primary-light to-slate-100 rounded-lg flex items-center justify-center">
                          <BookOpen size={18} strokeWidth={1} className="text-slate-300" />
                        </div>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-semibold text-slate-800 max-w-[200px] truncate">{book.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                        <Building2 size={10} /> {book.publisher?.name || "—"}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <span className="inline-flex items-center gap-1 bg-primary-light text-primary-deep text-xs font-semibold px-2.5 py-1 rounded-full">
                        <Tag size={10} /> {book.category?.name || "—"}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-600 text-sm">
                      <span className="flex items-center gap-1"><PenLine size={11} className="text-slate-400" /> {book.author?.name || "—"}</span>
                    </td>
                    <td className="px-5 py-3 text-right font-bold text-slate-800">
                      Rp {Number(book.price).toLocaleString("id-ID")}
                    </td>
                    <td className="px-5 py-3 text-center">
                      <span className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full ${
                        book.stock > 10 ? "bg-emerald-100 text-emerald-700"
                          : book.stock > 0 ? "bg-amber-100 text-amber-700"
                          : "bg-red-100 text-red-600"
                      }`}>
                        {book.stock}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-center gap-1.5">
                        <Link to={`/books/${book.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-primary-light text-primary-deep rounded-lg hover:bg-primary-deep hover:text-white transition font-semibold">
                          Detail
                        </Link>
                        <Link to={`/books/edit/${book.id}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 transition font-semibold">
                          <Pencil size={11} /> Edit
                        </Link>
                        <button onClick={() => deleteBook(book.id, book.title)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs bg-red-50 text-accent-crimson rounded-lg hover:bg-red-100 transition font-semibold">
                          <Trash2 size={11} /> Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Pagination */}
          <div className="flex items-center justify-between px-5 py-4 border-t border-slate-100 bg-slate-50/50">
            <p className="text-xs text-slate-400">Halaman {currentPage} dari {lastPage}</p>
            <div className="flex gap-2">
              <button disabled={currentPage === 1} onClick={() => getBooks(currentPage - 1)}
                className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition font-medium">
                ← Prev
              </button>
              <button disabled={currentPage === lastPage} onClick={() => getBooks(currentPage + 1)}
                className="px-3 py-1.5 text-xs border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition font-medium">
                Next →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ═══ MEMBER: Book Card Grid ═══ */}
      {!isAdmin && (
        <>
          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/70 shadow-sm p-16 text-center text-slate-400">
              <BookOpen size={48} strokeWidth={1} className="mx-auto mb-3 text-slate-200" />
              <p className="font-serif font-semibold text-lg text-slate-600 mb-1">Buku tidak ditemukan</p>
              <p className="text-sm">Coba kata kunci yang berbeda</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
              {filtered.map((book) => <BookCard key={book.id} book={book} />)}
            </div>
          )}
          {lastPage > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button disabled={currentPage === 1} onClick={() => getBooks(currentPage - 1)}
                className="px-5 py-2 text-sm border border-slate-200 rounded-xl text-slate-600 hover:bg-primary-deep hover:text-white hover:border-primary-deep disabled:opacity-40 disabled:cursor-not-allowed transition font-semibold">
                ← Sebelumnya
              </button>
              <span className="text-sm text-slate-400 font-medium">{currentPage} / {lastPage}</span>
              <button disabled={currentPage === lastPage} onClick={() => getBooks(currentPage + 1)}
                className="px-5 py-2 text-sm border border-slate-200 rounded-xl text-slate-600 hover:bg-primary-deep hover:text-white hover:border-primary-deep disabled:opacity-40 disabled:cursor-not-allowed transition font-semibold">
                Berikutnya →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
