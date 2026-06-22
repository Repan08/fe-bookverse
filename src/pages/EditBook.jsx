import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api from "../api/axios";
import Swal from "sweetalert2";
import { BookOpen, Save, Loader2, ImagePlus, X } from "lucide-react";
import { Field, inputCls, FormCard, PageHeader, FormSection } from "../components/FormUI";

export default function EditBook() {
    const { id }   = useParams();
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [authors,    setAuthors]    = useState([]);
    const [publishers, setPublishers] = useState([]);
    const [loading,    setLoading]    = useState(false);
    const [fetching,   setFetching]   = useState(true);
    const [preview,    setPreview]    = useState(null);

    const [form, setForm] = useState({
        title: "", description: "", price: "", stock: "",
        category_id: "", author_id: "", publisher_id: "", cover: null,
    });
    const [errors, setErrors] = useState({});

    useEffect(() => { loadAll(); }, []);

    const loadAll = async () => {
        try {
            const [catRes, authRes, pubRes, bookRes] = await Promise.all([
                api.get("/categories"),
                api.get("/authors"),
                api.get("/publishers"),
                api.get(`/books/${id}`),
            ]);
            setCategories(catRes.data.data);
            setAuthors(authRes.data.data);
            setPublishers(pubRes.data.data);

            const b = bookRes.data.data;
            setForm({
                title:        b.title        || "",
                description:  b.description  || "",
                price:        b.price        || "",
                stock:        b.stock        || "",
                category_id:  b.category_id  || "",
                author_id:    b.author_id    || "",
                publisher_id: b.publisher_id || "",
                cover: null,
            });
            if (b.cover_url) setPreview(b.cover_url);
        } catch (err) {
            console.error(err);
        } finally {
            setFetching(false);
        }
    };

    const handleFile = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        setForm(f => ({ ...f, cover: file }));
        setPreview(URL.createObjectURL(file));
    };

    const validate = () => {
        const e = {};
        if (!form.title.trim())             e.title        = "Judul wajib diisi";
        if (!form.price || form.price <= 0) e.price        = "Harga wajib diisi";
        if (!form.category_id)              e.category_id  = "Pilih kategori";
        if (!form.author_id)                e.author_id    = "Pilih penulis";
        if (!form.publisher_id)             e.publisher_id = "Pilih penerbit";
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;
        try {
            setLoading(true);
            if (form.cover) {
                const fd = new FormData();
                Object.entries(form).forEach(([k, v]) => { if (v !== null && v !== "") fd.append(k, v); });
                fd.append("_method", "PUT");
                await api.post(`/books/${id}`, fd, { headers: { "Content-Type": "multipart/form-data" } });
            } else {
                const { cover, ...data } = form;
                await api.put(`/books/${id}`, data);
            }
            await Swal.fire({ icon: "success", title: "Buku diperbarui!", timer: 1500, showConfirmButton: false });
            navigate("/books");
        } catch (err) {
            Swal.fire("Error", err.response?.data?.message || "Gagal memperbarui buku", "error");
        } finally {
            setLoading(false);
        }
    };

    if (fetching) return (
        <div className="flex justify-center py-16">
            <Loader2 size={28} className="animate-spin text-primary-deep" />
        </div>
    );

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            <PageHeader
                title="Edit Buku"
                subtitle="Perbarui informasi buku di bawah ini"
                backTo="/books"
                backLabel="Kembali ke Daftar Buku"
                icon={BookOpen}
            />

            <FormCard onSubmit={handleSubmit}>
                {/* Cover + basic info */}
                <FormSection title="Informasi Utama">
                    <div className="flex gap-6">
                        {/* Cover */}
                        <div className="shrink-0">
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Cover Buku</p>
                            <label className="cursor-pointer block">
                                <div className="w-28 h-40 rounded-xl border-2 border-dashed border-slate-200 hover:border-accent-gold transition flex flex-col items-center justify-center overflow-hidden bg-slate-50 group">
                                    {preview ? (
                                        <img src={preview} alt="preview" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="flex flex-col items-center gap-2 text-slate-400 group-hover:text-primary-deep transition p-3 text-center">
                                            <ImagePlus size={24} strokeWidth={1.5} />
                                            <p className="text-[10px] font-semibold">Ganti Cover</p>
                                        </div>
                                    )}
                                </div>
                                <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
                            </label>
                            {preview && (
                                <button type="button"
                                    onClick={() => { setPreview(null); setForm(f => ({ ...f, cover: null })); }}
                                    className="mt-1.5 text-[11px] text-accent-crimson hover:underline flex items-center gap-0.5 mx-auto">
                                    <X size={11} /> Hapus
                                </button>
                            )}
                        </div>

                        {/* Title + Desc */}
                        <div className="flex-1 space-y-4">
                            <Field label="Judul Buku" error={errors.title} required>
                                <input type="text" value={form.title}
                                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                                    className={inputCls(errors.title)} />
                            </Field>
                            <Field label="Deskripsi">
                                <textarea rows={5} value={form.description}
                                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                                    className={inputCls() + " resize-none"} />
                            </Field>
                        </div>
                    </div>
                </FormSection>

                {/* Price + Stock */}
                <FormSection title="Harga & Stok">
                    <div className="grid grid-cols-2 gap-4">
                        <Field label="Harga (Rp)" error={errors.price} required>
                            <input type="number" min="0" value={form.price}
                                onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                                className={inputCls(errors.price)} />
                        </Field>
                        <Field label="Stok">
                            <input type="number" min="0" value={form.stock}
                                onChange={e => setForm(f => ({ ...f, stock: e.target.value }))}
                                className={inputCls()} />
                        </Field>
                    </div>
                </FormSection>

                {/* Dropdowns */}
                <FormSection title="Klasifikasi">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <Field label="Kategori" error={errors.category_id} required>
                            <select value={form.category_id}
                                onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
                                className={inputCls(errors.category_id)}>
                                <option value="">— Pilih Kategori —</option>
                                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </Field>
                        <Field label="Penulis" error={errors.author_id} required>
                            <select value={form.author_id}
                                onChange={e => setForm(f => ({ ...f, author_id: e.target.value }))}
                                className={inputCls(errors.author_id)}>
                                <option value="">— Pilih Penulis —</option>
                                {authors.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
                            </select>
                        </Field>
                        <Field label="Penerbit" error={errors.publisher_id} required>
                            <select value={form.publisher_id}
                                onChange={e => setForm(f => ({ ...f, publisher_id: e.target.value }))}
                                className={inputCls(errors.publisher_id)}>
                                <option value="">— Pilih Penerbit —</option>
                                {publishers.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                            </select>
                        </Field>
                    </div>
                </FormSection>

                {/* Actions */}
                <div className="flex gap-3 pt-2 border-t border-slate-100">
                    <button type="submit" disabled={loading} className="btn-primary">
                        {loading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                        Simpan Perubahan
                    </button>
                    <Link to="/books" className="btn-secondary">Batal</Link>
                </div>
            </FormCard>
        </div>
    );
}
