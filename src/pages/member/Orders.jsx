import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/axios";
import Swal from "sweetalert2";
import Loading from "../../components/Loading";

const statusBadge = (status) => {
    const map = {
        pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
        paid: "bg-green-100 text-green-700 border-green-200",
        cancelled: "bg-red-100 text-red-700 border-red-200",
    };
    const icons = { pending: "⏳", paid: "✅", cancelled: "❌" };
    return (
        <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${map[status] || "bg-gray-100 text-gray-600"}`}
        >
            {icons[status]} {status?.charAt(0).toUpperCase() + status?.slice(1)}
        </span>
    );
};

export default function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [payingId, setPayingId] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            setLoading(true);
            const res = await api.get("/orders");
            setOrders(res.data.data || []);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    const handlePay = async (orderId) => {
        const { value: method } = await Swal.fire({
            title: "Pilih Metode Pembayaran",
            input: "select",
            inputOptions: {
                transfer_bank: "Transfer Bank",
                kartu_kredit: "Kartu Kredit",
                dompet_digital: "Dompet Digital (OVO/GoPay)",
                tunai: "Tunai",
            },
            inputPlaceholder: "-- Pilih metode --",
            showCancelButton: true,
            confirmButtonText: "Bayar",
            confirmButtonColor: "#4f46e5",
            cancelButtonText: "Batal",
            inputValidator: (value) => {
                if (!value) return "Pilih metode pembayaran terlebih dahulu";
            },
        });

        if (!method) return;

        try {
            setPayingId(orderId);
            await api.post(`/payments/${orderId}`, { payment_method: method });
            await Swal.fire({
                icon: "success",
                title: "Pembayaran Berhasil!",
                text: "Terima kasih. Poin reward sudah ditambahkan.",
                confirmButtonColor: "#4f46e5",
            });
            loadOrders();
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Gagal",
                text: error.response?.data?.message || "Pembayaran gagal",
            });
        } finally {
            setPayingId(null);
        }
    };

    if (loading) return <Loading />;

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">Riwayat Order</h1>
                    <p className="text-gray-400 text-sm mt-1">{orders.length} order ditemukan</p>
                </div>
                <Link
                    to="/books"
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition"
                >
                    + Beli Buku
                </Link>
            </div>

            {orders.length === 0 ? (
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-16 text-center">
                    <div className="text-6xl mb-4">📦</div>
                    <h2 className="text-xl font-semibold text-gray-700 mb-2">Belum Ada Order</h2>
                    <p className="text-gray-400 mb-6">Kamu belum pernah melakukan pembelian.</p>
                    <Link
                        to="/books"
                        className="inline-block bg-indigo-600 text-white px-6 py-2.5 rounded-lg hover:bg-indigo-700 transition font-medium"
                    >
                        Mulai Belanja
                    </Link>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map((order) => (
                        <div
                            key={order.id}
                            className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
                        >
                            {/* Order Header */}
                            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-50">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-xl">
                                        🧾
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-800 text-sm">
                                            {order.invoice_number}
                                        </p>
                                        <p className="text-xs text-gray-400">
                                            {new Date(order.created_at).toLocaleDateString("id-ID", {
                                                day: "numeric",
                                                month: "long",
                                                year: "numeric",
                                            })}
                                        </p>
                                    </div>
                                </div>
                                {statusBadge(order.status)}
                            </div>

                            {/* Order Items */}
                            <div className="px-5 py-3 space-y-2">
                                {order.items?.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex items-center justify-between text-sm"
                                    >
                                        <div className="flex items-center gap-2 text-gray-700">
                                            <span className="text-base">📗</span>
                                            <span className="truncate max-w-[250px]">
                                                {item.book?.title}
                                            </span>
                                            <span className="text-gray-400">×{item.qty}</span>
                                        </div>
                                        <span className="font-medium text-gray-700 shrink-0">
                                            Rp {(item.price * item.qty).toLocaleString("id-ID")}
                                        </span>
                                    </div>
                                ))}
                            </div>

                            {/* Order Footer */}
                            <div className="flex items-center justify-between px-5 py-4 bg-gray-50 border-t border-gray-100">
                                <div>
                                    <span className="text-xs text-gray-500">Total Pembayaran</span>
                                    <p className="font-bold text-indigo-600 text-lg">
                                        Rp {Number(order.total_price).toLocaleString("id-ID")}
                                    </p>
                                    {order.earned_points > 0 && (
                                        <p className="text-xs text-amber-600">
                                            🌟 +{order.earned_points} poin diperoleh
                                        </p>
                                    )}
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => navigate(`/orders/${order.id}`)}
                                        className="px-4 py-2 text-sm border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-100 transition font-medium"
                                    >
                                        Detail
                                    </button>
                                    {order.status === "pending" && (
                                        <button
                                            onClick={() => handlePay(order.id)}
                                            disabled={payingId === order.id}
                                            className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition font-medium disabled:opacity-60"
                                        >
                                            {payingId === order.id ? "Memproses..." : "💳 Bayar"}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
