import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from "react-router-dom";
import agent from "../../api/axios";
import { formatPrice } from '../../utils/formatting';
import { pluralizeReviews } from '../../utils/pluralize';
import { ChevronLeft, ChevronRight, Heart, MessageCircle, Scale, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ReviewsSection from '../components/ReviewsSection';
import { useConfirm } from '../context/ModalContext';
import { usePageTitle } from '../hooks/usePageTitle';

function ProductDetailsPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [product, setProduct] = useState(null);
    usePageTitle(product ? product.name : "");
    const [loading, setLoading] = useState(true);
    const [activeImg, setActiveImg] = useState(0);
    const [isInComparison, setIsInComparison] = useState(false);
    const [isInWishlist, setIsInWishlist] = useState(false);

    const { showConfirm } = useConfirm();

    useEffect(() => {
        const fetchProduct = async () => {
            try {
                const response = await agent.get(`/product/${id}`);
                setProduct(response.data);
                if (user) {
                    setIsInComparison(JSON.parse(localStorage.getItem("comparisonProducts") || "[]").includes(response.data.id));
                    setIsInWishlist(JSON.parse(localStorage.getItem("wishlistProducts") || "[]").includes(response.data.id));
                }
            } catch (ex) {
                console.error("Помилка завантаження товару:", ex);
            } finally {
                setLoading(false);
            }
        };
        fetchProduct();
    }, [id, user]);

    useEffect(() => {
        if (product && product.id) {
            const history = JSON.parse(localStorage.getItem("history") || "[]");
            const updatedHistory = [
                product.id,
                ...history.filter(prevId => prevId !== product.id)
            ].slice(0, 15);

            localStorage.setItem("history", JSON.stringify(updatedHistory));
        }
    }, [product]);

    const handleAddToCart = async (e) => {
        e.preventDefault();
        if (!product.isInStock) {
            await showConfirm({
                title: 'Товар недоступний',
                message: "Вибачте, цей товар зараз недоступний",
                confirmText: 'OK',
                variant: 'info'
            });
            return;
        }
        if (!user)
            return navigate("/account/authorization");
        try {
            const newCount = await agent.post(`/cart?productId=${product.id}`);
            localStorage.setItem("cartCount", JSON.stringify(newCount.data));
            window.dispatchEvent(new Event("storage_updated"));
        } catch (error) {
            await showConfirm({
                title: 'Помилка',
                message: "Помилка при додаванні в кошик",
                confirmText: 'OK',
                type: 'info',
                variant: 'danger'
            });
            console.error("Add to cart error:", error);
        }
    };

    const handleAddToComparison = async (e) => {
        e.preventDefault();
        if (!user)
            return navigate("/account/authorization");
        try {
            const response = await agent.post(`/comparison/${product.id}`);
            localStorage.setItem("comparisonProducts", JSON.stringify(response.data));
            setIsInComparison(response.data.includes(product.id));
            window.dispatchEvent(new Event("storage_updated"));
        } catch (ex) {
            console.error(ex);
        }
    };

    const handleAddToWishlist = async (e) => {
        e.preventDefault();
        if (!user)
            return navigate("/account/authorization");
        try {
            const response = await agent.post(`/wishlist/${product.id}`);
            localStorage.setItem("wishlistProducts", JSON.stringify(response.data));
            setIsInWishlist(response.data.includes(product.id));
            window.dispatchEvent(new Event("storage_updated"));
        } catch (ex) {
            console.error(ex);
        }
    };

    if (loading)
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
    if (!product)
        return (
            <div className="w-full min-h-screen bg-slate-50 pb-16">
                <div className="container mx-auto px-4 md:px-6 py-8">
                    <div className="p-10 md:p-20 text-center">Товар не знайдено</div>
                </div>
            </div>
        );

    return (
        <div className="w-full min-h-screen bg-slate-50 pb-16">
            <div className="container mx-auto px-4 md:px-6 py-4 md:py-8">
                <nav className="flex flex-wrap items-center gap-1 md:gap-2 text-xs md:text-sm text-gray-400 mb-4 md:mb-6">
                    <Link to="/" className="hover:underline">Головна</Link>
                    {product.categoryPath.map((cat) => (
                        <div key={cat.id} className="flex items-center gap-1 md:gap-2">
                            <span>&gt;</span>
                            <span className="hover:underline cursor-pointer" onClick={() => navigate(`/search?CategoryId=${cat.id}`)}>{cat.name}</span>
                        </div>
                    ))}
                    <span>&gt;</span>
                    <span className="text-gray-600 truncate max-w-[150px] sm:max-w-xs">{product.name}</span>
                </nav>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 mb-6 md:mb-8 items-start">
                    <div className="lg:col-span-5 bg-white rounded-2xl md:rounded-3xl p-4 md:p-6 border border-gray-100 shadow-sm relative overflow-hidden">
                        <div className="aspect-square flex items-center justify-center mb-4 md:mb-6 relative group">
                            <img
                                src={(!product.imageURLs || product.imageURLs.length === 0 || product.imageURLs[activeImg] === "placeholder.jpg")
                                    ? "/placeholder.jpg"
                                    : product.imageURLs[activeImg]}
                                alt={product.name}
                                className="max-h-full object-contain p-2"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = "/placeholder.jpg";
                                }}
                            />

                            <div className="absolute top-2 right-2 flex flex-col gap-2 z-20 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                                <button
                                    className={`p-2 rounded-md shadow-sm transition-all duration-200 cursor-pointer border border-gray-100
                                    ${isInWishlist
                                            ? "bg-red-500 text-white hover:bg-red-600 border-red-500"
                                            : "bg-white/80 backdrop-blur-sm text-slate-600 hover:text-red-500 hover:bg-red-50"}`}
                                    onClick={handleAddToWishlist}
                                >
                                    <Heart className="size-4 md:size-5" />
                                </button>
                                <button
                                    className={`p-2 rounded-md shadow-sm transition-all duration-200 cursor-pointer border border-gray-100
                                    ${isInComparison
                                            ? "bg-yellow-400 text-white hover:bg-yellow-500 border-yellow-400"
                                            : "bg-white/80 backdrop-blur-sm text-slate-600 hover:text-blue-500 hover:bg-blue-50"}`}
                                    onClick={handleAddToComparison}
                                >
                                    <Scale className="size-4 md:size-5" />
                                </button>
                            </div>

                            {product.imageURLs.length > 1 && (
                                <div className="absolute inset-0 flex items-center justify-between px-1 md:px-2 pointer-events-none">
                                    <button
                                        className="p-1.5 md:p-2 bg-white/60 backdrop-blur-sm rounded-xl shadow-md cursor-pointer hover:bg-white/90 transition-all pointer-events-auto md:opacity-0 md:group-hover:opacity-100"
                                        onClick={() => setActiveImg((prev) => (prev - 1 + product.imageURLs.length) % product.imageURLs.length)}
                                    >
                                        <ChevronLeft className="size-5 md:size-6 text-slate-700" />
                                    </button>
                                    <button
                                        className="p-1.5 md:p-2 bg-white/60 backdrop-blur-sm rounded-xl shadow-md cursor-pointer hover:bg-white/90 transition-all pointer-events-auto md:opacity-0 md:group-hover:opacity-100"
                                        onClick={() => setActiveImg((prev) => (prev + 1) % product.imageURLs.length)}
                                    >
                                        <ChevronRight className="size-5 md:size-6 text-slate-700" />
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="flex gap-2 overflow-x-auto pb-2 custom-scrollbar">
                            {product.imageURLs.map((img, index) => (
                                <div key={index} onClick={() => setActiveImg(index)} className={`size-12 md:size-16 rounded-lg p-1 flex-shrink-0 cursor-pointer hover:border-blue-500 transition-all 
                                    ${index === activeImg ? "border-2 md:border-4 border-blue-500" : "border"}`}>
                                    <img
                                        src={img === "placeholder.jpg" ? "/placeholder.jpg" : img}
                                        className="w-full h-full object-contain"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = "/placeholder.jpg";
                                        }}
                                    />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="lg:col-span-7 flex flex-col gap-4 md:gap-6">
                        <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-6 border border-gray-100 shadow-sm flex flex-col gap-4">
                            <h1 className="text-xl md:text-2xl lg:text-3xl font-bold text-slate-900 leading-snug md:leading-tight">
                                {product.name}
                            </h1>

                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <span className={`self-start px-3 py-1 md:px-4 md:py-1.5 rounded-xl font-bold text-xs md:text-sm whitespace-nowrap 
                                    ${product.isInStock ? 'bg-green-100 text-green-600 border-green-700 border-2' : 'bg-gray-100 text-gray-500'}`}>
                                    {product.isInStock ? 'Є в наявності' : 'Немає в наявності'}
                                </span>

                                <div className="flex flex-wrap items-center gap-2 md:gap-3">
                                    <div className="flex text-yellow-400">
                                        {[...Array(5)].map((_, i) => (
                                            <Star
                                                key={i}
                                                className={`size-4 md:size-5 lg:size-6 ${i < product.rating ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`}
                                            />
                                        ))}
                                    </div>
                                    <span className="flex items-center text-gray-400 text-sm md:text-base lg:text-lg whitespace-nowrap">
                                        <MessageCircle className="size-4 md:size-5 lg:size-6 mr-1.5" />
                                        {product.reviewsCount} <span className="hidden sm:inline ml-1">{pluralizeReviews(product.reviewsCount)}</span>
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-6 border border-gray-100 shadow-sm">
                            <div className="flex flex-wrap items-center gap-3 md:gap-4 mb-2 md:mb-4">
                                {product.oldPrice && (
                                    <span className="text-gray-400 line-through text-base md:text-lg">{formatPrice(product.oldPrice)} ₴</span>
                                )}
                                {product.oldPrice && (
                                    <span className="bg-red-500 text-white text-[10px] md:text-xs px-2 py-1 rounded-lg font-bold">
                                        -{Math.round((1 - product.price / product.oldPrice) * 100)}%
                                    </span>
                                )}
                            </div>
                            <div className={`text-3xl md:text-4xl lg:text-5xl font-bold mb-5 md:mb-6 ${product.oldPrice ? "text-red-600" : "text-slate-900"}`}>
                                {formatPrice(product.price)} ₴
                            </div>

                            <div className="flex gap-2 md:gap-3">
                                <button
                                    onClick={handleAddToCart}
                                    disabled={!product.isInStock}
                                    className={`flex-1 py-3 md:py-4 rounded-xl md:rounded-2xl font-bold text-sm md:text-base flex items-center justify-center gap-2 
                                    ${product.isInStock
                                            ? "bg-slate-900 text-white hover:bg-slate-800 transition-all active:scale-95 cursor-pointer"
                                            : "bg-gray-100 text-gray-400 cursor-not-allowed"}`}
                                >
                                    <svg className="size-5 md:size-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm-8 2a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" /></svg>
                                    Купити
                                </button>
                                <button
                                    className={`p-3 md:p-4 rounded-xl md:rounded-2xl shadow-sm transition-all duration-200 cursor-pointer border border-gray-100 flex items-center justify-center
                                    ${isInWishlist
                                            ? "bg-red-500 text-white hover:bg-red-600 border-red-500"
                                            : "bg-white text-slate-600 hover:text-red-500 hover:bg-red-50"}`}
                                    onClick={handleAddToWishlist}
                                >
                                    <Heart className="size-5 md:size-6" />
                                </button>
                                <button
                                    className={`p-3 md:p-4 rounded-xl md:rounded-2xl shadow-sm transition-all duration-200 cursor-pointer border border-gray-100 flex items-center justify-center
                                    ${isInComparison
                                            ? "bg-yellow-400 text-white hover:bg-yellow-500 border-yellow-400"
                                            : "bg-white text-slate-600 hover:text-blue-500 hover:bg-blue-50"}`}
                                    onClick={handleAddToComparison}
                                >
                                    <Scale className="size-5 md:size-6" />
                                </button>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl md:rounded-3xl p-5 md:p-6 border border-gray-100 shadow-sm flex-grow">
                            <h3 className="text-lg md:text-xl font-bold mb-3 md:mb-4 text-center border-b pb-2">Опис</h3>
                            <p className="text-slate-700 leading-relaxed text-sm md:text-base">
                                {product.description || "Пропонуємо до Вашої уваги " + product.name}
                            </p>
                        </div>
                    </div>
                </div>

                <div className='grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 mb-6 md:mb-8 items-start'>
                    <div className="lg:col-span-5 bg-white rounded-2xl md:rounded-3xl p-4 md:p-6 border border-gray-100 shadow-sm relative overflow-hidden">
                        <h3 className="text-lg md:text-xl font-bold mb-4 md:mb-6 text-center bg-white border-b pb-2">Характеристики</h3>
                        <div className="overflow-x-auto">
                            <table className="w-full text-xs md:text-sm">
                                <tbody>
                                    {product.productSpecifications.map((spec, index) => (
                                        <tr key={index} className={`border-t border-gray-200 bg-slate-50/50`}>
                                            <td className="p-3 md:p-4 text-sm md:text-base text-slate-500 font-medium w-1/2 md:w-2/3 align-top">{spec.name}:</td>
                                            <td className="p-3 md:p-4 text-sm md:text-base text-slate-900 font-medium text-right break-words">{spec.value}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="lg:col-span-7 bg-white rounded-2xl md:rounded-3xl border border-gray-100 shadow-sm mb-8 overflow-hidden">
                        <ReviewsSection productId={product.id} currentUser={user} />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProductDetailsPage;