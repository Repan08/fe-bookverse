import { useLocation } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import AppRoutes from "../routes/AppRoutes";

export default function MainLayout() {
  const location = useLocation();

  const isLoginPage = location.pathname === "/login";

  return (
    <>
      {isLoginPage ? (
        <AppRoutes />
      ) : (
        <div className="flex min-h-screen bg-[#FAF9F6]">
          <Sidebar />

          <div className="flex-1 flex flex-col min-h-screen overflow-x-hidden">
            <Navbar />

            <main className="flex-1 p-6 lg:p-8">
              <AppRoutes />
            </main>
          </div>
        </div>
      )}
    </>
  );
}