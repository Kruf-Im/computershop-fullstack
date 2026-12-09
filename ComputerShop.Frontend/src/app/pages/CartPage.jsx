import { useState, useEffect } from 'react';
import { Link } from "react-router-dom";
import { Trash2, Minus, Plus } from "lucide-react";
import agent from "../../api/axios";
import { formatPrice } from '../../utils/formatting';
import { getErrorMessage } from '../../utils/apiError';
import { usePageTitle } from '../hooks/usePageTitle';

function CartPage() {
    usePageTitle("Кошик");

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
            const status = ex.response?.status;
            let errorMessage = getErrorMessage(ex, {
                409: "Нажаль, на складі недостатньо цього товару",
                404: "Товар не знайдено"
            });
            if (status === 404) {
                fetchCart();
            } else {
                errorMessage = "Не вдалося оновити кількість товару. Спробуйте ще раз.";
            }
            setError({productId, errorMessage});
            setTimeout(() => setError(null), 3000);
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

    const cartItems = cart?.items || [];

    if (cartItems.length === 0) {
        return (
            <div className="w-full min-h-screen bg-slate-50">
                <div className="container mx-auto px-6 py-8">
                    <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                        <Link to="/" className="hover:underline">Головна</Link>
                        <span>&gt;</span>
                        <span className="text-gray-600 font-medium">Кошик</span>
                    </nav>

                    <h1 className="text-4xl font-bold text-slate-950 mb-10 md:mb-12">Мій кошик</h1>
                    <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-16 text-center">
                        <div className="max-w-md mx-auto">
                            <h2 className="text-2xl font-medium text-gray-600 mb-4">Ваш кошик порожній</h2>
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="w-full min-h-screen bg-slate-50">
            <div className="container mx-auto px-4 md:px-6 py-8">
                <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                    <Link to="/" className="hover:underline">Головна</Link>
                    <span>&gt;</span>
                    <span className="text-gray-600 font-medium">Кошик</span>
                </nav>

                <h1 className="text-3xl md:text-4xl font-bold text-slate-950 mb-8 md:mb-12">Мій кошик</h1>

                <div className="flex flex-col gap-6">
                    <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                        {cartItems.map((item) => (
                            <div key={item.id} className="flex flex-col border-b border-gray-100 last:border-0">
                                <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6 p-4 md:p-6">
                                    <div className="flex items-start gap-4 flex-1 min-w-0">
                                        <div className="size-20 md:size-24 shrink-0 bg-gray-50 rounded-xl p-2 border border-gray-100">
                                            <Link to={`/product/${item.id}`}>
                                                <img
                                                    src={item.mainImage === "placeholder.jpg" ? "/placeholder.jpg" : item.mainImage}
                                                    alt={item.name}
                                                    className="w-full h-full object-contain"
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src = "/placeholder.jpg";
                                                    }}
                                                />
                                            </Link>
                                        </div>
                                        <div className="flex flex-col gap-2 flex-1 min-w-0 py-1">
                                            <Link to={`/product/${item.id}`} className="text-sm md:text-base font-bold text-slate-900 line-clamp-2">
                                                {item.name}
                                            </Link>
                                            <div className="flex flex-wrap items-center gap-2">
                                                {item.oldPrice && (
                                                    <span className="text-xs text-gray-400 line-through">
                                                        {formatPrice(item.oldPrice)}₴
                                                    </span>
                                                )}
                                                <span className={`text-sm md:text-base font-bold whitespace-nowrap ${item.oldPrice ? "text-red-600" : "text-slate-900"}`}>
                                                    {formatPrice(item.price)}₴
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between md:justify-end w-full md:w-auto gap-4 mt-2 md:mt-0">
                                        <div className="flex items-center border border-gray-200 rounded-xl bg-white overflow-hidden shrink-0">
                                            <button
                                                onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                                className="p-2 md:p-3 hover:bg-gray-50 transition-colors text-gray-500 cursor-pointer active:bg-gray-100"
                                            >
                                                <Minus size={16} />
                                            </button>
                                            <div className="w-8 md:w-10 text-center font-bold text-sm md:text-base text-slate-900">
                                                {item.quantity}
                                            </div>
                                            <button
                                                onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                                className="p-2 md:p-3 hover:bg-gray-50 transition-colors text-gray-500 cursor-pointer active:bg-gray-100"
                                            >
                                                <Plus size={16} />
                                            </button>
                                        </div>

                                        <div className="text-lg md:text-xl font-bold text-slate-900 md:min-w-28 text-right truncate">
                                            {formatPrice(item.totalItemPrice)}₴
                                        </div>

                                        <button
                                            onClick={() => handleRemove(item.id)}
                                            className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all cursor-pointer border border-gray-200 rounded-xl shrink-0"
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                </div>

                                {error?.productId === item.id && (
                                    <div className="px-4 md:px-6 pb-4 animate-in slide-in-from-top-1 duration-200">
                                        <div className="bg-red-50 text-red-600 text-xs font-bold py-2 px-4 rounded-lg border border-red-100">
                                            {error.message}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6 bg-white p-6 md:p-8 rounded-2xl border border-gray-200 shadow-sm">
                        <div className="flex items-center gap-3 w-full md:w-auto justify-center md:justify-start border-b md:border-b-0 border-gray-100 pb-4 md:pb-0">
                            <span className="text-xl md:text-2xl font-bold text-gray-600">Разом:</span>
                            <span className="text-3xl md:text-4xl font-black text-slate-950">{formatPrice(cart.totalSum)}₴</span>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full md:w-auto">
                            <Link to="/" className="w-full sm:w-auto py-3 md:py-4 px-6 border-2 border-green-500 text-green-600 rounded-xl font-bold hover:bg-green-50 active:scale-95 transition-all text-center text-sm md:text-base">
                                Продовжити покупки
                            </Link>
                            <Link to="/checkout" className="w-full sm:w-auto py-3 md:py-4 px-6 bg-green-500 text-white rounded-xl font-bold hover:bg-green-600 active:scale-95 transition-all text-center text-sm md:text-base">
                                Оформити замовлення
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default CartPage;