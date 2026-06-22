import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/axios";
import Swal from "sweetalert2";
import { ShoppingCart, LogOut } from "lucide-react";

export default function Navbar() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  useEffect(() => {
    if (token) fetchProfile();
    else setLoading(false);
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get("/profile");
      setUser(res.data);
    } catch {
      localStorage.clear();
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    const ok = await Swal.fire({
      title: "Keluar?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Ya",
      cancelButtonText: "Batal",
    });
    if (!ok.isConfirmed) return;
    try {
      await api.post("/logout");
    } catch { }
    localStorage.clear();
    navigate("/login");
  };

  if (loading) {
    return (
      <div className="h-16 bg-white border-b flex items-center px-6">
        <div className="w-32 h-4 bg-slate-100 animate-pulse rounded" />
      </div>
    );
  }

  return (
    <header className="h-16 bg-white border-b px-6 flex justify-between items-center">
      <h2 className="text-sm font-semibold text-slate-600">
        {user?.role === "admin" ? "Admin Panel" : "BookVerse"}
      </h2>

      <div className="flex items-center gap-3">
        {!token && (
          <>
            <Link to="/login" className="text-xs font-semibold text-slate-600">
              Login
            </Link>
            <Link
              to="/register"
              className="text-xs font-semibold text-white bg-indigo-600 px-4 py-2 rounded-lg"
            >
              Register
            </Link>
          </>
        )}

        {token && user?.role === "member" && (
          <Link to="/cart" className="flex items-center gap-1 text-xs font-semibold">
            <ShoppingCart size={14} />
            Cart
          </Link>
        )}

        {token && user && (
          <>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full bg-indigo-600 text-white flex items-center justify-center text-sm font-bold">
                {user.name[0]}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-semibold">{user.name}</p>
                <p className="text-[10px] uppercase font-bold text-indigo-600">
                  {user.role}
                </p>
              </div>
            </div>

            <button
              onClick={logout}
              className="flex items-center gap-1 text-xs font-semibold text-red-600 px-3 py-2 rounded-lg"
            >
              <LogOut size={13} />
              Logout
            </button>
          </>
        )}
      </div>
    </header>
  );
}