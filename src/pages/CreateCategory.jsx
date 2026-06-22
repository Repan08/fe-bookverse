import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import Swal from "sweetalert2";
import { Tag, Save, Loader2 } from "lucide-react";
import { Field, inputCls, FormCard, PageHeader } from "../components/FormUI";

export default function CreateCategory() {
    const navigate = useNavigate();
    const [name,    setName]    = useState("");
    const [loading, setLoading] = useState(false);
    const [error,   setError]   = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!name.trim()) { setError("Nama kategori wajib diisi"); return; }
        setError("");
        setLoading(true);
        try {
            await api.post("/categories", { name });
            await Swal.fire({ icon: "success", title: "Kategori ditambahkan!", timer: 1500, showConfirmButton: false });
            navigate("/categories");
        } catch (err) {
            setError(err.response?.data?.message || "Gagal menambahkan kategori.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-lg mx-auto space-y-6">
            <PageHeader title="Tambah Kategori" backTo="/categories" backLabel="Kembali ke Kategori" icon={Tag} />
            <FormCard onSubmit={handleSubmit}>
                <Field label="Nama Kategori" error={error} required>
                    <input
                        type="text"
                        placeholder="Contoh: Fiksi, Non-fiksi, Sains..."
                        value={name}
                        onChange={e => setName(e.target.value)}
                        className={inputCls(error)}
                    />
                </Field>
                <div className="flex gap-3 pt-2">
                    <button type="submit" disabled={loading} className="btn-primary">
                        {loading ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                        Simpan
                    </button>
                    <Link to="/categories" className="btn-secondary">Batal</Link>
                </div>
            </FormCard>
        </div>
    );
}
