import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/axios";
import Swal from "sweetalert2";
import Loading from "../components/Loading";
const statusBadge = (status) => {
    const map = {
        pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
        paid: "bg-green-100 text-green-700 border-green-200",
        cancelled: "bg-red-100 text-red-700 border-red-200",
    };
    const icons = { pending: "⏳", paid: "✅", cancelled: "❌" };
    return (
        <span
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold border ${map[status] || "bg-gray-100 text-gray-600"}`}
        >
            {icons[status]} {status?.charAt(0).toUpperCase() + status?.slice(1)}
        </span>
    );
};

export default function OrderDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadOrder();
    }, [id]);

    const loadOrder = async () => {
        try {
            setLoading(true);
            const res = await api.get(`/orders/${id}`);
            setOrder(res.data.data);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    const handlePay = async () => {
        const { value: method } = await Swal.fire({
            title: "Pilih Metode Pembayaran",
            input: "select",
            inputOptions: {
                transfer_bank:  "🏦 Transfer Bank",
                kartu_kredit:   "💳 Kartu Kredit / Debit",
                dompet_digital: "📱 Dompet Digital (GoPay/OVO/Dana)",
                tunai:          "💵 Bayar Tunai (COD)",
            },
            inputPlaceholder: "-- Pilih metode --",
            showCancelButton: true,
            confirmButtonText: "Lanjut ke Pembayaran",
            confirmButtonColor: "#4f46e5",
            cancelButtonText: "Batal",
            inputValidator: (value) => {
                if (!value) return "Pilih metode pembayaran";
            },
        });

        if (!method) return;

        // Arahkan ke halaman pembayaran
        navigate(`/payment/${id}?method=${method}`);
    };

    if (loading) return <Loading />;
    if (!order) return (
        <div className="text-center py-20 text-gray-400">Order tidak ditemukan.</div>
    );

    const subtotal = order.items?.reduce((s, i) => s + i.price * i.qty, 0) || 0;

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            {/* Back */}
            <button
                onClick={() => navigate("/orders")}
                className="flex items-center gap-1 text-slate-500 hover:text-slate-800 transition text-sm"
            >
                ← Kembali ke Riwayat Order
            </button>

            {/* Title */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Detail Order</h1>
                    <p className="text-gray-400 text-sm mt-0.5">{order.invoice_number}</p>
                </div>
                {statusBadge(order.status)}
            </div>

            {/* Info Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 grid grid-cols-2 gap-4 text-sm">
                <div>
                    <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">Invoice</p>
                    <p className="font-semibold text-gray-800">{order.invoice_number}</p>
                </div>
                <div>
                    <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">Tanggal</p>
                    <p className="font-semibold text-gray-800">
                        {new Date(order.created_at).toLocaleDateString("id-ID", {
                            weekday: "long",
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                        })}
                    </p>
                </div>
                <div>
                    <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">Status</p>
                    {statusBadge(order.status)}
                </div>
                {order.payment && (
                    <div>
                        <p className="text-gray-400 text-xs uppercase tracking-wide mb-1">
                            Metode Bayar
                        </p>
                        <p className="font-semibold text-gray-800 capitalize">
                            {order.payment.payment_method?.replace(/_/g, " ")}
                        </p>
                    </div>
                )}
            </div>

            {/* Items */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-50">
                    <h2 className="font-bold text-gray-800">Item yang Dibeli</h2>
                </div>
                <div className="divide-y divide-gray-50">
                    {order.items?.map((item) => (
                        <div key={item.id} className="flex items-center gap-4 px-5 py-4">
                            <div className="w-12 h-14 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg flex items-center justify-center text-xl shrink-0">
                                📗
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="font-semibold text-gray-800 text-sm truncate">
                                    {item.book?.title}
                                </p>
                                <p className="text-gray-400 text-xs mt-0.5">
                                    Rp {Number(item.price).toLocaleString("id-ID")} × {item.qty}
                                </p>
                            </div>
                            <p className="font-bold text-gray-800 text-sm shrink-0">
                                Rp {(item.price * item.qty).toLocaleString("id-ID")}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Summary */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
                <h2 className="font-bold text-gray-800 mb-4">Ringkasan Pembayaran</h2>
                <div className="space-y-2 text-sm text-gray-600">
                    <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>Rp {Number(subtotal).toLocaleString("id-ID")}</span>
                    </div>
                    <div className="flex justify-between font-bold text-base text-gray-800 border-t border-gray-100 pt-2 mt-2">
                        <span>Total</span>
                        <span className="text-indigo-600">
                            Rp {Number(order.total_price).toLocaleString("id-ID")}
                        </span>
                    </div>
                    {order.earned_points > 0 && (
                        <div className="flex justify-between text-amber-600 text-xs pt-1">
                            <span>Poin Diperoleh</span>
                            <span>+{order.earned_points} poin</span>
                        </div>
                    )}
                </div>

                {order.status === "pending" && (
                    <button
                        onClick={handlePay}
                        className="mt-5 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 rounded-xl transition"
                    >
                        💳 Bayar Sekarang
                    </button>
                )}

                {order.status === "paid" && (
                    <div className="mt-4 flex items-center gap-2 text-green-600 text-sm font-medium">
                        <span>✅</span>
                        <span>
                            Dibayar pada{" "}
                            {order.payment?.created_at
                                ? new Date(order.payment.created_at).toLocaleDateString("id-ID", {
                                      day: "numeric",
                                      month: "long",
                                      year: "numeric",
                                  })
                                : "-"}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}
