import { useState } from 'react';
import { Star, Heart, Scale, ShoppingCart, MessageCircle } from "lucide-react";
import agent from "../../../api/axios";
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { formatPrice } from '../../../utils/formatting';
import { pluralizeReviews } from '../../../utils/pluralize';
import { useConfirm } from '../../context/ModalContext';

export function ProductCard({ product }) {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { showConfirm } = useConfirm();

    const discount = product.oldPrice
        ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
        : 0;

    const imageUrl = product.mainImage === "placeholder.jpg"
        ? "/placeholder.jpg"
        : product.mainImage;

    const [isInComparison, setIsInComparison] = useState(
        JSON.parse(localStorage.getItem("comparisonProducts") || "[]").includes(product.id) && user
    );

    const [isInWishlist, setIsInWishlist] = useState(
        JSON.parse(localStorage.getItem("wishlistProducts") || "[]").includes(product.id) && user
    );

    const handleAddToCart = async (e) => {
        e.preventDefault();
        if (!product.isInStock) {
            await showConfirm({
                title: 'Товар недоступний',
                message: "Вибачте, цей товар зараз недоступний",
                confirmText: 'OK',
                variant: 'info',
                type: 'info',
            });
            return;
        }
        if (!user) {
            navigate("/account/authorization");
            return;
        }

        try {
            const newCount = await agent.post(`/cart?productId=${product.id}`);
            localStorage.setItem("cartCount", JSON.stringify(newCount.data));
            window.dispatchEvent(new Event("storage_updated"));
        } catch (ex) {
            console.error("Помилка додавання в кошик:", ex);
        }
    };

    const handleAddToComparison = async (e) => {
        e.preventDefault();
        if (!user) {
            navigate("/account/authorization");
            return;
        }
        try {
            const response = await agent.post(`/comparison/${product.id}`);
            localStorage.setItem("comparisonProducts", JSON.stringify(response.data));
            setIsInComparison(response.data.includes(product.id));
            window.dispatchEvent(new Event("storage_updated"));
        } catch (ex) {
            console.error("Помилка додавання до порівняння:", ex);
        }
    };

    const handleAddToWishlist = async (e) => {
        e.preventDefault();
        if (!user) {
            navigate("/account/authorization");
            return;
        }
        try {
            const response = await agent.post(`/wishlist/${product.id}`);
            localStorage.setItem("wishlistProducts", JSON.stringify(response.data));
            setIsInWishlist(response.data.includes(product.id));
            window.dispatchEvent(new Event("storage_updated"));
        } catch (ex) {
            console.error("Помилка додавання до списку бажання:", ex);
        }
    };

    return (
        <div className={`group relative flex flex-col border border-gray-200 rounded-xl overflow-hidden h-full bg-white hover:shadow-lg transition-all ${!product.isInStock ? "opacity-60 grayscale" : ""}`}>
            <div className="p-3 md:p-4 flex flex-col flex-1">
                <div className="relative aspect-square mb-3 md:mb-4 bg-gray-50 rounded-lg overflow-hidden shrink-0">
                    <Link to={`/product/${product.id}`} onClick={() => window.scrollTo({ top: 0, left: 0, behavior: "smooth" })}>
                        <img
                            src={imageUrl}
                            alt={product.name}
                            className="w-full h-full object-contain p-2 md:p-4"
                            onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = "/placeholder.jpg";
                            }}
                        />
                    </Link>

                    {!product.isInStock && (
                        <div className="absolute top-2 left-2">
                            <span className="bg-gray-500 text-white text-[8px] md:text-[10px] px-2 py-1 rounded-full uppercase font-bold">
                                Немає в наявності
                            </span>
                        </div>
                    )}

                    <div className="absolute top-2 right-2 flex flex-col gap-1.5 md:gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                        <button
                            className={`p-1.5 md:p-2 rounded-md shadow-sm transition-all duration-200 cursor-pointer
                                ${isInWishlist
                                    ? "bg-red-500 text-white hover:bg-red-600"
                                    : "bg-white/90 backdrop-blur-sm text-slate-600 hover:text-red-500 hover:bg-red-50"}`}
                            onClick={handleAddToWishlist}
                        >
                            <Heart className="size-3.5 md:size-4" />
                        </button>
                        <button
                            className={`p-1.5 md:p-2 rounded-md shadow-sm transition-all duration-200 cursor-pointer
                                ${isInComparison
                                    ? "bg-yellow-400 text-white hover:bg-yellow-500"
                                    : "bg-white/90 backdrop-blur-sm text-slate-600 hover:text-blue-500 hover:bg-blue-50"}`}
                            onClick={handleAddToComparison}
                        >
                            <Scale className="size-3.5 md:size-4" />
                        </button>
                    </div>
                </div>

                <div className="flex flex-col grow">
                    <h3 className="text-xs md:text-sm font-medium line-clamp-2 min-h-[2rem] md:min-h-[2.5rem] mb-2 hover:text-blue-600 cursor-pointer transition-colors">
                        <Link to={`/product/${product.id}`} onClick={() => window.scrollTo({ top: 0, left: 0, behavior: "smooth" })}>
                            {product.name}
                        </Link>
                    </h3>

                    <div className="flex flex-wrap items-center gap-1.5 md:gap-2 mb-2 md:mb-3">
                        <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                                <Star
                                    key={i}
                                    className={`size-3 md:size-3.5 ${i < product.rating ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`}
                                />
                            ))}
                        </div>
                        <div className="flex items-center gap-1 text-[10px] md:text-xs text-gray-500">
                            <MessageCircle className="size-3 md:size-3.5" />
                            <span>{product.reviewsCount} <span className="hidden sm:inline">{pluralizeReviews(product.reviewsCount)}</span></span>
                        </div>
                    </div>

                    <div className="mb-3 md:mb-4 mt-auto">
                        {product.oldPrice && (
                            <div className="flex items-center gap-1.5 md:gap-2 mb-0.5">
                                <span className="text-[10px] md:text-xs text-gray-400 line-through">
                                    {formatPrice(product.oldPrice)} ₴
                                </span>
                                <span className="bg-red-500 text-white text-[9px] md:text-xs px-1.5 py-0.5 rounded font-bold tracking-tight">
                                    -{discount}%
                                </span>
                            </div>
                        )}
                        <div className={`text-base md:text-lg font-bold leading-tight ${product.oldPrice ? "text-red-600" : "text-slate-900"}`}>
                            {formatPrice(product.price)} ₴
                        </div>
                    </div>

                    <button
                        onClick={handleAddToCart}
                        disabled={!product.isInStock}
                        className={`w-full flex items-center justify-center gap-1.5 md:gap-2 py-2 md:py-2.5 rounded-lg text-xs md:text-sm font-semibold transition-colors 
                            ${product.isInStock
                                ? "bg-slate-900 text-white hover:bg-slate-800 cursor-pointer active:scale-95"
                                : "bg-gray-100 text-gray-400 cursor-not-allowed"}`}
                    >
                        <ShoppingCart className="size-3.5 md:size-4 shrink-0" />
                        <span className="truncate">Додати в кошик</span>
                    </button>
                </div>

            </div>
        </div>
    );
}