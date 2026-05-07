import { useState } from "react";
import { Outlet, Navigate, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LayoutDashboard, Package, ShoppingCart, MessageSquare, LogOut, Menu, X, ExternalLink } from "lucide-react";

export default function AdminRoot() {
    const { user, loading, logout } = useAuth();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    if (loading) {
        return (
            <div className="w-full min-h-screen bg-slate-50 flex items-center justify-center pb-16">
                <svg className="w-12 h-12 text-gray-300 animate-spin" viewBox="0 0 64 64" fill="none"
                    xmlns="http://www.w3.org/2000/svg" width="24" height="24">
                    <path
                        d="M32 3C35.8083 3 39.5794 3.75011 43.0978 5.20749C46.6163 6.66488 49.8132 8.80101 52.5061 11.4939C55.199 14.1868 57.3351 17.3837 58.7925 20.9022C60.2499 24.4206 61 28.1917 61 32C61 35.8083 60.2499 39.5794 58.7925 43.0978C57.3351 46.6163 55.199 49.8132 52.5061 52.5061C49.8132 55.199 46.6163 57.3351 43.0978 58.7925C39.5794 60.2499 35.8083 61 32 61C28.1917 61 24.4206 60.2499 20.9022 58.7925C17.3837 57.3351 14.1868 55.199 11.4939 52.5061C8.801 49.8132 6.66487 46.6163 5.20749 43.0978C3.7501 39.5794 3 35.8083 3 32C3 28.1917 3.75011 24.4206 5.2075 20.9022C6.66489 17.3837 8.80101 14.1868 11.4939 11.4939C14.1868 8.80099 17.3838 6.66487 20.9022 5.20749C24.4206 3.7501 28.1917 3 32 3L32 3Z"
                        stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"></path>
                    <path
                        d="M32 3C36.5778 3 41.0906 4.08374 45.1692 6.16256C49.2477 8.24138 52.7762 11.2562 55.466 14.9605C58.1558 18.6647 59.9304 22.9531 60.6448 27.4748C61.3591 31.9965 60.9928 36.6232 59.5759 40.9762"
                        stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-900">
                    </path>
                </svg>
            </div>
        );
    }

    if (!user || user.role !== 'Admin') {
        return <Navigate to="/" replace />;
    }

    const menuItems = [
        { to: "/admin", icon: <LayoutDashboard size={20} />, label: "Головна", end: true },
        { to: "/admin/products", icon: <Package size={20} />, label: "Товари" },
        { to: "/admin/orders", icon: <ShoppingCart size={20} />, label: "Замовлення" },
        { to: "/admin/reviews", icon: <MessageSquare size={20} />, label: "Відгуки" },
    ];

    const NavItem = ({ to, icon, label, end }) => (
        <NavLink
            to={to}
            end={end}
            onClick={() => setIsMobileMenuOpen(false)}
            className={({ isActive }) => `
                flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200
                ${isActive 
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20" 
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"}
            `}
        >
            {icon}
            <span className="font-medium">{label}</span>
        </NavLink>
    );

    return (
        <div className="flex min-h-screen bg-slate-50 text-slate-900">
            <div className="md:hidden fixed top-0 left-0 right-0 bg-slate-900 text-white p-4 flex justify-between items-center z-50">
                <span className="font-bold tracking-tight text-blue-500">PCbitStore</span>
                <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2">
                    {isMobileMenuOpen ? <X /> : <Menu />}
                </button>
            </div>

            <aside className={`
                fixed inset-y-0 left-0 z-40 w-72 bg-slate-950 text-white p-6 transform transition-transform duration-300 ease-in-out shrink-0
                md:relative md:translate-x-0
                ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
            `}>
                <div className="mb-10 px-4">
                    <h1 className="text-2xl font-bold text-blue-500">
                        PCbitStore
                    </h1>
                </div>

                <nav className="flex flex-col gap-2">
                    {menuItems.map((item) => (
                        <NavItem key={item.to} {...item} />
                    ))}
                    
                    <div className="h-px bg-slate-800 my-4 mx-4"></div>

                    <button 
                        onClick={logout}
                        className="flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-xl transition-all mt-auto cursor-pointer"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">Вийти</span>
                    </button>
                </nav>
            </aside>

            {isMobileMenuOpen && (
                <div 
                    className="fixed inset-0 bg-black/50 z-30 md:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                ></div>
            )}

            <main className="flex-1 flex flex-col min-w-0">
                <div className="flex-1 p-4 md:p-10 mt-16 md:mt-0">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}