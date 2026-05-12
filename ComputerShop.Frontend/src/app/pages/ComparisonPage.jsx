import { useState, useEffect } from 'react';
import { Link } from "react-router-dom";
import agent from "../../api/axios";
import { ShoppingCart, X, MessageCircle, Star } from "lucide-react";
import { formatPrice } from '../../utils/formatting';
import { pluralizeReviews } from '../../utils/pluralize';
import { useConfirm } from '../context/ModalContext';
import { usePageTitle } from '../hooks/usePageTitle';

function ComparisonPage() {
    usePageTitle("Порівняння товарів");

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const { showConfirm } = useConfirm();

    useEffect(() => {
        const fetchComparison = async () => {
            try {
                const response = await agent.get("/comparison");
                setProducts(response.data);
            } catch (ex) {
                console.error("Error loading comparison:", ex);
            } finally {
                setLoading(false);
            }
        };
        fetchComparison();
    }, []);

    const allSpecNames = Array.from(
        new Set(products.flatMap(p => p.productSpecifications.map(s => s.name)))
    );

    const handleRemove = async (id) => {
        try {
            const response = await agent.post(`/comparison/${id}`);
            setProducts(prev => prev.filter(p => p.id !== id));
            localStorage.setItem("comparisonProducts", JSON.stringify(response.data));
            window.dispatchEvent(new Event("storage_updated"));
        } catch (ex) {
            await showConfirm({
                title: 'Помилка',
                message: "Помилка при видаленні",
                confirmText: 'OK',
                type: 'info',
                variant: 'danger'
            });
            console.error("Error removing comparison: ", ex);
        }
    };

    const handleAddToCart = async (e, product) => {
        e.preventDefault();
        if (!product.isInStock) {
            await showConfirm({
                title: 'Товар недоступний',
                message: "Вибачте, цей товар зараз недоступний",
                confirmText: 'OK',
                type: 'info',
                variant: 'info'
            });
            return;
        }

        try {
            const response = await agent.post(`/cart?productId=${product.id}`);
            localStorage.setItem("cartCount", JSON.stringify(response.data));
            window.dispatchEvent(new Event("storage_updated"));
        } catch (ex) {
            console.error("Помилка додовання в кошик:", ex);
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
    if (products.length === 0) return (
        <div className="w-full min-h-screen bg-slate-50">
            <div className="container mx-auto px-6 py-8">
                <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                    <Link to="/" className="hover:underline">Головна</Link>
                    <span>&gt;</span>
                    <span className="text-gray-600">Порівняння товарів</span>
                </nav>

                <h1 className="text-4xl font-bold text-slate-950 mb-10 md:mb-12">Порівняння товарів</h1>

                <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-16 text-center">
                    <div className="max-w-md mx-auto">
                        <h2 className="text-2xl font-medium text-gray-600 mb-4">Ваш список порівнянь порожній</h2>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <div className="w-full min-h-screen bg-slate-50">
            <div className="container mx-auto px-6 py-8">
                <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                    <Link to="/" className="hover:underline">Головна</Link>
                    <span>&gt;</span>
                    <span className="text-gray-600">Порівняння товарів</span>
                </nav>

                <h1 className="text-3xl font-bold text-slate-950 mb-8">Порівняння товарів</h1>

                <div className="overflow-x-auto border border-gray-200 rounded-sm">
                    <table className="w-full border-collapse table-fixed min-w-[800px] bg-white">
                        <thead>
                            <tr className="border-b border-gray-200">
                                <td className="p-4 w-64 text-center font-medium border-r border-gray-200">
                                    Товар
                                </td>
                                {products.map(product => (
                                    <td key={product.id} className="p-4 border-r border-gray-200 relative group h-full">
                                        <button
                                            onClick={() => handleRemove(product.id)}
                                            className="absolute top-2 right-2 p-1 text-gray-300 hover:text-red-500 z-10 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X className="size-5" />
                                        </button>

                                        <div className="flex flex-col h-[400px]">
                                            <div className="h-48 flex items-center justify-center p-2 mb-4 shrink-0">
                                                <Link to={`/product/${product.id}`} className="h-48 flex items-center justify-center p-2 mb-4 shrink-0">
                                                    <img
                                                        src={product.mainImage === "placeholder.jpg" ? "/placeholder.jpg" : product.mainImage}
                                                        className="w-full h-full object-contain p-4"
                                                        alt={product.name}
                                                        onError={(e) => {
                                                            e.target.onerror = null;
                                                            e.target.src = "/placeholder.jpg";
                                                        }}
                                                    />
                                                </Link>
                                            </div>

                                            <div className="flex-grow">
                                                <Link to={`/product/${product.id}`} className="flex-grow">
                                                    <h3 className="text-[13px] font-bold text-slate-900 leading-snug mb-2 line-clamp-3 overflow-hidden text-ellipsis">
                                                        {product.name}
                                                    </h3>
                                                </Link>
                                            </div>

                                            <div className="flex items-center gap-1 mb-2">
                                                <div className="flex">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star key={i} className={`size-3.5 ${i < product.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-200 fill-gray-200"}`} />
                                                    ))}
                                                </div>
                                                <div className="flex items-center gap-1 text-[12px] text-gray-400 ml-1">
                                                    <MessageCircle className="size-3.5" />
                                                    <span>{product.reviewsCount} {pluralizeReviews(product.reviewsCount)}</span>
                                                </div>
                                            </div>

                                            <div className="mt-auto flex items-end justify-between">
                                                <div className="flex flex-col">
                                                    {product.oldPrice && (
                                                        <span className="text-[12px] text-gray-400 line-through leading-none">
                                                            {formatPrice(product.oldPrice)} ₴
                                                        </span>
                                                    )}
                                                    <span className={`text-[18px] font-bold ${product.oldPrice ? "text-red-600" : "text-slate-900"} leading-none`}>
                                                        {formatPrice(product.price)} ₴
                                                    </span>
                                                </div>
                                                <button onClick={(e) => handleAddToCart(e, product)} className="p-2 bg-slate-950 text-white rounded-md hover:bg-slate-800 transition-colors cursor-pointer">
                                                    <ShoppingCart className="size-5" />
                                                </button>
                                            </div>
                                        </div>
                                    </td>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {allSpecNames.map(specName => (
                                <tr key={specName} className="border-b border-gray-200">
                                    <td className="p-3 border-r border-gray-200 text-center font-bold text-slate-800 text-[14px]">
                                        {specName}:
                                    </td>
                                    {products.map(product => {
                                        const spec = product.productSpecifications.find(s => s.name === specName);
                                        return (
                                            <td key={product.id} className="p-3 border-r border-gray-200 text-center text-slate-700 text-[14px]">
                                                {spec ? spec.value : <span className="text-slate-700">—</span>}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

export default ComparisonPage;