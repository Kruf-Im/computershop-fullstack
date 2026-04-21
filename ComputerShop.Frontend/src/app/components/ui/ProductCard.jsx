import {useState} from 'react';
import {Star, Heart, Scale, ShoppingCart, MessageCircle} from "lucide-react";
import agent from "../../../api/axios";
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {formatPrice} from '../../../utils/formatting';
import {pluralizeReviews} from '../../../utils/pluralize';


export function ProductCard({ product }) {
  const navigate = useNavigate();
  const {user} = useAuth();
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
    if (!product.isInStock) return;

    try {
      const newCount = await agent.post(`/cart?productId=${product.id}`);
      localStorage.setItem("cartCount", JSON.stringify(newCount.data));
      window.dispatchEvent(new Event("storage_updated"));
    } catch (error) {
      alert(error.response?.data || "Помилка при додаванні");
      console.error("Add to cart error:", error);
    }
  };

  const handleAddToComparison = async (e) =>{
    e.preventDefault();
    if(!user){
      navigate("account/authorization");
      return;
    }
    try{
      const response = await agent.post(`/comparison/${product.id}`);
      localStorage.setItem("comparisonProducts", JSON.stringify(response.data));
      setIsInComparison(response.data.includes(product.id));
      window.dispatchEvent(new Event("storage_updated"));
    } catch (ex){
      alert(error.response?.data || "Помилка при додаванні");
      console.error("Comparison error:", ex);
    }
  }

  const handleAddToWishlist = async (e) =>{
    e.preventDefault();
    if(!user){
      navigate("account/authorization");
      return;
    }
    try{
      const response = await agent.post(`/wishlist/${product.id}`);
      localStorage.setItem("wishlistProducts", JSON.stringify(response.data));
      setIsInWishlist(response.data.includes(product.id));
      window.dispatchEvent(new Event("storage_updated"));
    } catch (ex){
      alert(error.response?.data || "Помилка при додаванні");
      console.error("Wishlist error:", ex);
    }
  }

  return (
    <div className={`group relative flex flex-col border border-gray-200 rounded-xl overflow-hidden h-full bg-white hover:shadow-lg transition-all ${!product.isInStock ? "opacity-60 grayscale" : ""}`}>
      
      {/* Image */}
      <div className="p-4 flex flex-col flex-1">
        <div className="relative aspect-square mb-4 bg-gray-50 rounded-lg overflow-hidden">
          <Link to={`/product/${product.id}`} onClick={()=> window.scrollTo({top:0,left:0, behavior: "smooth"})}>
            <img
              src={imageUrl}
              alt={product.name}
              className="w-full h-full object-contain p-4"/>
            </Link>

          {/* Out of Stock */}
          {!product.isInStock && (
            <div className="absolute top-2 left-2">
              <span className="bg-gray-500 text-white text-[10px] px-2 py-1 rounded-full uppercase font-bold">
                Немає в наявності
              </span>
            </div>
          )}

          <div className="absolute top-2 right-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button className={`p-2 rounded-md shadow-sm transition-all duration-200 cursor-pointer
                ${isInWishlist 
                  ? "bg-red-500 text-white hover:bg-red-600" 
                  : "bg-white text-slate-600 hover:text-red-500 hover:bg-red-50"}`} onClick={handleAddToWishlist}>
              <Heart className="size-4" />
            </button>
            <button className={`p-2 rounded-md shadow-sm transition-all duration-200 cursor-pointer
              ${isInComparison ? 
              "bg-yellow-400 text-white hover:bg-yellow-500" 
              : "bg-white text-slate-600 hover:text-blue-500 hover:bg-blue-50"}`} onClick={handleAddToComparison}>
              <Scale className="size-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-col flex-grow">
          {/* Title */}
          <h3 className="text-sm font-medium line-clamp-2 min-h-[2.5rem] mb-2 hover:text-blue-600 cursor-pointer">
            <Link to={`/product/${product.id}`} onClick={()=> window.scrollTo({top:0,left:0, behavior: "smooth"})}>
              {product.name}
            </Link>
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`size-3.5 ${i < product.rating ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`}
                />
              ))}
            </div>
            <div className="flex items-center gap-1 text-xs text-gray-500">
              <MessageCircle className="size-3.5" />
              <span>{product.reviewsCount} {pluralizeReviews(product.reviewsCount)}</span>
            </div>
          </div>

          {/* Price */}
          <div className="mb-4">
            {product.oldPrice && (
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-xs text-gray-400 line-through">
                  {formatPrice(product.oldPrice)} ₴
                </span>
                <span className="bg-red-100 text-red-600 text-[10px] px-1.5 py-0.5 rounded font-bold">
                  -{discount}%
                </span>
              </div>
            )}
            <div className={`text-lg font-bold ${product.oldPrice ? "text-red-600" : "text-slate-900"}`}>
              {formatPrice(product.price)} ₴
            </div>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={!product.isInStock}
            className={`w-full mt-auto flex items-center justify-center gap-2 py-2.5 rounded-lg font-semibold transition-colors 
              ${product.isInStock 
                ? "bg-slate-900 text-white hover:bg-slate-800 cursor-pointer" 
                : "bg-gray-100 text-gray-400 cursor-not-allowed"}`}>
            <ShoppingCart className="size-4" />
            Додати в кошик
          </button>
        </div>
      </div>
    </div>
  );
}