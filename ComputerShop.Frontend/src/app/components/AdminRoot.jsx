import { useState } from "react";
import { Outlet, Navigate, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LayoutDashboard, Package, ShoppingCart, MessageSquare, LogOut, Menu, X, ExternalLink } from "lucide-react";

export default function AdminRoot() {
    const { user, loading, logout } = useAuth();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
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
                <span className="font-bold tracking-tight text-blue-400">PCbit <span className="text-white">Admin</span></span>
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