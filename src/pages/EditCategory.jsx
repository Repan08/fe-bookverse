import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api from "../api/axios";
import Swal from "sweetalert2";
import { Tag, Save, Loader2 } from "lucide-react";
import { Field, inputCls, FormCard, PageHeader } from "../components/FormUI";

export default function EditCategory() {
    const { id }   = useParams();
    const navigate = useNavigate();
    const [name,     setName]     = useState("");
    const [loading,  setLoading]  = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error,    setError]    = useState("");

    useEffect(() => {
        api.get(`/categories/${id}`)
            .then(res => setName(res.data.data?.name || ""))
            .catch(console.error)
            .finally(() => setFetching(false));
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) { setError("Nama kategori wajib diisi"); return; }
        setError("");
        setLoading(true);
        try {
            await api.put(`/categories/${id}`, { name });
            await Swal.fire({ icon: "success", title: "Kategori diperbarui!", timer: 1500, showConfirmButton: false });
            navigate("/categories");
        } catch (err) {
            setError(err.response?.data?.message || "Gagal memperbarui kategori.");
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
        <div className="max-w-lg mx-auto space-y-6">
            <PageHeader title="Edit Kategori" backTo="/categories" backLabel="Kembali ke Kategori" icon={Tag}
                subtitle="Perbarui nama kategori di bawah ini" />
            <FormCard onSubmit={handleSubmit}>
                <Field label="Nama Kategori" error={error} required>
                    <input
                        type="text"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className={inputCls(error)}
                    />
                </Field>
                <div className="flex gap-3 pt-2">
                    <button type="submit" disabled={loading} className="btn-primary">
                        {loading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                        Simpan Perubahan
                    </button>
                    <Link to="/categories" className="btn-secondary">Batal</Link>
                </div>
            </FormCard>
        </div>
    );
}
