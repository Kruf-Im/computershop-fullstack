import { useState, useEffect } from 'react';
import { Link } from "react-router-dom";
import { Trash2, Minus, Plus, AlertCircle } from "lucide-react";
import agent from "../../api/axios";
import { formatPrice } from '../../utils/formatting';

function CartPage() {
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCart = async () => {
        try {
            const response = await agent.get("/cart");
            setCart(response.data);
            localStorage.setItem("cartCount", JSON.stringify(response.data.items.length));
            window.dispatchEvent(new Event("storage_updated"));
        } catch (ex) {
            console.error("Помилка завантаження кошика:", ex);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCart();
    }, []);

    const handleUpdateQuantity = async (productId, newQuantity) => {
        setError(null);

        if (newQuantity <= 0) {
            handleRemove(productId);
            return;
        }

        try {
            await agent.put(`/cart/${productId}`, newQuantity, {
                headers: { 'Content-Type': 'application/json' }
            });
            fetchCart();
        } catch (ex) {
            if (ex.response?.data?.includes("Недостатньо товару")) {
                setError({
                    productId,
                    message: "На жаль, на складі більше немає цього товару"
                });
                setTimeout(() => setError(null), 3000);
            }
            console.error(ex);
        }
    };

    const handleRemove = async (productId) => {
        try {
            await agent.delete(`/cart/${productId}`);
            fetchCart();
        } catch (ex) {
            console.error(ex);
        }
    };

    if (loading) {
        return (
            <div className="w-full min-h-screen bg-slate-50 flex items-center justify-center pb-16">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    const cartItems = cart?.items || [];

    return (
        <div className="w-full min-h-screen bg-slate-50">
            <div className="container mx-auto px-6 py-8">
                <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                    <Link to="/" className="hover:underline">Головна</Link>
                    <span>&gt;</span>
                    <span className="text-gray-600 font-medium">Кошик</span>
                </nav>

                <h1 className="text-4xl font-bold text-slate-950 mb-10 md:mb-12">Мій кошик</h1>

                {cartItems.length > 0 ? (
                    <div className="flex flex-col gap-6">
                        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                            {cartItems.map((item) => (
                                <div key={item.id} className="flex flex-col border-b border-gray-100 last:border-0">
                                    <div className="flex items-center gap-6 p-6">
                                        <div className="size-20 flex-shrink-0 bg-gray-50 rounded-xl p-2">
                                            <Link to={`/product/${item.id}`}>
                                                <img 
                                                    src={item.mainImage === "placeholder.jpg" ? "/placeholder.jpg" : item.mainImage} 
                                                    alt={item.name}
                                                    className="w-full h-full object-contain" 
                                                />
                                            </Link>
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <Link to={`/product/${item.id}`} className="text-sm font-bold text-slate-900 hover:text-blue-600 transition-colors line-clamp-2">
                                                {item.name}
                                            </Link>
                                        </div>

                                        <div className="flex flex-col items-end min-w-[100px]">
                                            {item.oldPrice && (
                                                <span className="text-xs text-gray-400 line-through">
                                                    {formatPrice(item.oldPrice)}₴
                                                </span>
                                            )}
                                            <div className={`text-lg font-bold whitespace-nowrap ${item.oldPrice ? "text-red-600" : "text-slate-900"}`}>
                                                {formatPrice(item.price)}₴
                                            </div>
                                        </div>

                                        <div className="flex items-center border border-gray-200 rounded-xl bg-white overflow-hidden mx-4">
                                            <button 
                                                onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                                className="p-2 hover:bg-gray-50 transition-colors text-gray-500 cursor-pointer"
                                            >
                                                <Minus size={18} />
                                            </button>
                                            <div className="w-12 text-center font-bold text-slate-900">
                                                {item.quantity}
                                            </div>
                                            <button 
                                                onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                                className="p-2 hover:bg-gray-50 transition-colors text-gray-500 cursor-pointer"
                                            >
                                                <Plus size={18} />
                                            </button>
                                        </div>

                                        <div className="text-xl font-bold text-slate-900 min-w-[120px] text-right">
                                            {formatPrice(item.totalItemPrice)}₴ 
                                        </div>

                                        <button 
                                            onClick={() => handleRemove(item.id)}
                                            className="p-2 text-gray-400 hover:text-red-500 transition-colors cursor-pointer border border-gray-100 rounded-lg"
                                        >
                                            <Trash2 size={24} />
                                        </button>
                                    </div>

                                    {error?.productId === item.id && (
                                        <div className="px-6 pb-4 animate-in slide-in-from-top-1 duration-200">
                                            <div className="bg-red-50 text-red-600 text-xs font-bold py-2 px-4 rounded-lg flex items-center gap-2 border border-red-100">
                                                <AlertCircle size={14} />
                                                {error.message}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
                            <div className="flex items-center gap-2">
                                <span className="text-xl text-gray-500">Разом:</span>
                                <span className="text-3xl font-black text-slate-950">{formatPrice(cart.totalSum)}₴</span>
                            </div>

                            <div className="flex gap-4 w-full md:w-auto">
                                <Link to="/" className="flex-1 md:flex-none py-4 px-8 border-2 border-green-500 text-green-600 rounded-xl font-bold hover:bg-green-50 transition-all text-center">
                                    Продовжити покупки
                                </Link>
                                <Link to="/checkout" className="flex-1 md:flex-none py-4 px-8 bg-green-500 text-white rounded-xl font-bold hover:bg-green-600 shadow-green-200 transition-all text-center">
                                    Оформити замовлення
                                </Link>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-16 text-center">
                        <div className="max-w-md mx-auto">
                            <h2 className="text-2xl font-medium text-gray-600 mb-4">Ваш кошик порожній</h2>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default CartPage;