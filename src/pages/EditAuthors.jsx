import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import api from "../api/axios";
import Swal from "sweetalert2";
import { PenLine, Save, Loader2 } from "lucide-react";
import { Field, inputCls, FormCard, PageHeader } from "../components/FormUI";

export default function EditAuthors() {
    const { id }   = useParams();
    const navigate = useNavigate();
    const [name,     setName]     = useState("");
    const [loading,  setLoading]  = useState(false);
    const [fetching, setFetching] = useState(true);
    const [error,    setError]    = useState("");

    useEffect(() => {
        api.get(`/authors/${id}`)
            .then(res => setName(res.data.data?.name || ""))
            .catch(console.error)
            .finally(() => setFetching(false));
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) { setError("Nama penulis wajib diisi"); return; }
        setError("");
        setLoading(true);
        try {
            await api.put(`/authors/${id}`, { name });
            await Swal.fire({ icon: "success", title: "Penulis diperbarui!", timer: 1500, showConfirmButton: false });
            navigate("/authors");
        } catch (err) {
            setError(err.response?.data?.message || "Gagal memperbarui penulis.");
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
            <PageHeader title="Edit Penulis" backTo="/authors" backLabel="Kembali ke Penulis" icon={PenLine}
                subtitle="Perbarui nama penulis di bawah ini" />
            <FormCard onSubmit={handleSubmit}>
                <Field label="Nama Penulis" error={error} required>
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
                    <Link to="/authors" className="btn-secondary">Batal</Link>
                </div>
            </FormCard>
        </div>
    );
}
