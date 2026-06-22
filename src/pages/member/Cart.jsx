import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../../api/axios";
import Swal from "sweetalert2";
import Loading from "../../components/Loading";

export default function Cart() {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [checkingOut, setCheckingOut] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        getCart();
    }, []);

    const getCart = async () => {
        try {
            setLoading(true);
            const response = await api.get("/cart");
            setCart(response.data.data);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    const updateQty = async (id, qty) => {
        qty = parseInt(qty);
        if (!qty || qty < 1) return;
        try {
            await api.put(`/cart/${id}`, { qty });
            getCart();
        } catch (error) {
            Swal.fire("Error", error.response?.data?.message || "Gagal update qty", "error");
        }
    };

    const deleteItem = async (id) => {
        const result = await Swal.fire({
            title: "Hapus item ini?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#ef4444",
            confirmButtonText: "Hapus",
            cancelButtonText: "Batal",
        });
        if (!result.isConfirmed) return;
        try {
            await api.delete(`/cart/${id}`);
            getCart();
        } catch (error) {
            console.log(error);
        }
    };

    const checkout = async () => {
        const result = await Swal.fire({
            title: "Konfirmasi Checkout",
            text: `Total: Rp ${Number(total).toLocaleString("id-ID")}`,
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: "#16a34a",
            confirmButtonText: "Checkout",
            cancelButtonText: "Batal",
        });
        if (!result.isConfirmed) return;

        try {
            setCheckingOut(true);
            const response = await api.post("/checkout");
            await Swal.fire({
                icon: "success",
                title: "Checkout Berhasil!",
                text: response.data.message,
                confirmButtonText: "Lihat Order",
            });
            navigate("/orders");
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Gagal Checkout",
                text: error.response?.data?.message || "Terjadi kesalahan",
            });
        } finally {
            setCheckingOut(false);
        }
    };

    const total = cart?.items?.reduce(
        (sum, item) => sum + item.book.price * item.qty,
        0
    ) || 0;

    if (loading) return <Loading />;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-1 text-slate-500 hover:text-slate-800 transition"
                >
                    ← Kembali
                </button>
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Keranjang Belanja</h1>
                    <p className="text-gray-400 text-sm">
                        {cart?.items?.length || 0} item dalam keranjang
                    </p>
                </div>
            </div>

            {!cart?.items?.length ? (
                /* Empty State */
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 text-center">
                    <div className="text-6xl mb-4">🛒</div>
                    <h2 className="text-xl font-semibold text-gray-700 mb-2">Keranjang Kosong</h2>
                    <p className="text-gray-400 mb-6">Belum ada buku yang ditambahkan ke keranjang.</p>
                    <Link
                        to="/books"
                        className="inline-block bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 transition font-medium"
                    >
                        Lihat Katalog Buku
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Items */}
                    <div className="lg:col-span-2 space-y-3">
                        {cart.items.map((item) => (
                            <div
                                key={item.id}
                                className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex items-center gap-4"
                            >
                                {/* Book cover placeholder */}
                                <div className="w-14 h-18 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg flex items-center justify-center text-2xl shrink-0">
                                    📗
                                </div>

                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-gray-800 truncate">
                                        {item.book.title}
                                    </p>
                                    <p className="text-indigo-600 font-bold text-sm mt-1">
                                        Rp {Number(item.book.price).toLocaleString("id-ID")}
                                    </p>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => updateQty(item.id, item.qty - 1)}
                                        disabled={item.qty <= 1}
                                        className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                                    >
                                        −
                                    </button>
                                    <input
                                        type="number"
                                        min="1"
                                        value={item.qty}
                                        onChange={(e) => updateQty(item.id, e.target.value)}
                                        className="w-12 text-center border border-gray-200 rounded-lg py-1 text-sm font-medium"
                                    />
                                    <button
                                        onClick={() => updateQty(item.id, item.qty + 1)}
                                        className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-50"
                                    >
                                        +
                                    </button>
                                </div>

                                <div className="text-right min-w-[90px]">
                                    <p className="font-bold text-gray-800 text-sm">
                                        Rp {(item.book.price * item.qty).toLocaleString("id-ID")}
                                    </p>
                                </div>

                                <button
                                    onClick={() => deleteItem(item.id)}
                                    className="text-gray-400 hover:text-red-500 transition ml-1"
                                    title="Hapus"
                                >
                                    🗑️
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Order Summary */}
                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 h-fit">
                        <h2 className="font-bold text-gray-800 text-lg mb-4">Ringkasan Order</h2>

                        <div className="space-y-2 text-sm text-gray-600">
                            {cart.items.map((item) => (
                                <div key={item.id} className="flex justify-between">
                                    <span className="truncate max-w-[160px]">
                                        {item.book.title} ×{item.qty}
                                    </span>
                                    <span className="font-medium shrink-0">
                                        Rp {(item.book.price * item.qty).toLocaleString("id-ID")}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="border-t border-gray-100 mt-4 pt-4">
                            <div className="flex justify-between font-bold text-gray-800 text-base">
                                <span>Total</span>
                                <span className="text-indigo-600">
                                    Rp {Number(total).toLocaleString("id-ID")}
                                </span>
                            </div>
                            <p className="text-xs text-gray-400 mt-1">
                                🎁 Poin yang akan didapat: ~{Math.floor(total / 10000)} poin
                            </p>
                        </div>

                        <button
                            onClick={checkout}
                            disabled={checkingOut}
                            className="mt-5 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {checkingOut ? "Memproses..." : "Checkout Sekarang"}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
