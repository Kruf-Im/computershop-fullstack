import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from "react-router-dom";
import agent from "../../api/axios";
import {formatPrice} from '../../utils/formatting'
import {pluralizeReviews} from '../../utils/pluralize'
import { ChevronLeft, ChevronRight, Heart, MessageCircle, Scale, Star } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ReviewsSection from '../components/ReviewsSection';

function ProductDetailsPage(){
    const {id} = useParams();
    const navigate = useNavigate();
    const {user} = useAuth();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeImg, setActiveImg] = useState(0);
    const [isInComparison, setIsInComparison] = useState(false);
    const [isInWishlist, setIsInWishlist] = useState(false);

    useEffect(()=>{
        const fetchProduct = async () =>{
            try{
                const response = await agent.get(`/product/${id}`)
                setProduct(response.data);
                if(user){
                    setIsInComparison(JSON.parse(localStorage.getItem("comparisonProducts") || "[]").includes(response.data.id));
                    setIsInWishlist(JSON.parse(localStorage.getItem("wishlistProducts") || "[]").includes(response.data.id));
                }
            } catch(ex){
                console.error("Помилка завантаження товару:", ex);
            }
            finally{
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
        if (!product.isInStock) 
            return;
        try {
            const newCount = await agent.post(`/cart?productId=${product.id}`);
            localStorage.setItem("cartCount", JSON.stringify(newCount.data));
            window.dispatchEvent(new Event("storage_updated"));
        } catch (error) {
            alert(error.response?.data || "Помилка при додаванні");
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
                <svg class="w-12 h-12 text-gray-300 animate-spin" viewBox="0 0 64 64" fill="none"
                    xmlns="http://www.w3.org/2000/svg" width="24" height="24">
                    <path
                        d="M32 3C35.8083 3 39.5794 3.75011 43.0978 5.20749C46.6163 6.66488 49.8132 8.80101 52.5061 11.4939C55.199 14.1868 57.3351 17.3837 58.7925 20.9022C60.2499 24.4206 61 28.1917 61 32C61 35.8083 60.2499 39.5794 58.7925 43.0978C57.3351 46.6163 55.199 49.8132 52.5061 52.5061C49.8132 55.199 46.6163 57.3351 43.0978 58.7925C39.5794 60.2499 35.8083 61 32 61C28.1917 61 24.4206 60.2499 20.9022 58.7925C17.3837 57.3351 14.1868 55.199 11.4939 52.5061C8.801 49.8132 6.66487 46.6163 5.20749 43.0978C3.7501 39.5794 3 35.8083 3 32C3 28.1917 3.75011 24.4206 5.2075 20.9022C6.66489 17.3837 8.80101 14.1868 11.4939 11.4939C14.1868 8.80099 17.3838 6.66487 20.9022 5.20749C24.4206 3.7501 28.1917 3 32 3L32 3Z"
                        stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"></path>
                    <path
                        d="M32 3C36.5778 3 41.0906 4.08374 45.1692 6.16256C49.2477 8.24138 52.7762 11.2562 55.466 14.9605C58.1558 18.6647 59.9304 22.9531 60.6448 27.4748C61.3591 31.9965 60.9928 36.6232 59.5759 40.9762"
                        stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" class="text-gray-900">
                    </path>
                </svg>
            </div>
        );
    if (!product) 
        return (
            <div className="w-full min-h-screen bg-slate-50 pb-16">
                <div className="container mx-auto px-6 py-8"> 
                    <div className="p-20 text-center">Товар не знайдено</div> 
                </div>
            </div>
        );

    return(
        <div className="w-full min-h-screen bg-slate-50 pb-16">
            <div className="container mx-auto px-6 py-8"> 
                {/* Breadcrumbs */}
                <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                    <Link to="/" className="hover:underline">Головна</Link>
                    {product.categoryPath.map((cat)=>(
                        <div key={cat.id} className="flex items-center gap-2">
                            <span>&gt;</span>
                            <span className="hover:underline cursor-pointer" onClick={() => navigate(`/search?CategoryId=${cat.id}`)}>{cat.name}</span>
                        </div>
                    ))}
                    <span>&gt;</span>
                    <span className="text-gray-600">{product.name}</span>
                </nav>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8 items-start">
                    <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-gray-100 shadow-sm relative overflow-hidden">
                        <div className="aspect-square flex items-center justify-center mb-6 relative group"> 
                            <img 
                                src={(!product.imageURLs || product.imageURLs.length === 0 || product.imageURLs[activeImg] === "placeholder.jpg") 
                                    ? "/placeholder.jpg" 
                                    : product.imageURLs[activeImg]} 
                                alt={product.name}
                                className="max-h-full object-contain"
                            />

                            <div className="absolute top-2 right-2 flex flex-col gap-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button 
                                    className={`p-2 rounded-md shadow-sm transition-all duration-200 cursor-pointer border border-gray-100
                                    ${isInWishlist 
                                        ? "bg-red-500 text-white hover:bg-red-600 border-red-500" 
                                        : "bg-white text-slate-600 hover:text-red-500 hover:bg-red-50"}`}
                                    onClick={handleAddToWishlist}
                                >
                                    <Heart className={`size-5`} />
                                </button>
                                <button 
                                    className={`p-2 rounded-md shadow-sm transition-all duration-200 cursor-pointer border border-gray-100
                                    ${isInComparison 
                                        ? "bg-yellow-400 text-white hover:bg-yellow-500 border-yellow-400" 
                                        : "bg-white text-slate-600 hover:text-blue-500 hover:bg-blue-50"}`}
                                    onClick={handleAddToComparison}
                                >
                                    <Scale className="size-5" />
                                </button>
                            </div>

                            {product.imageURLs.length > 1 && (
                                <div className="absolute inset-0 flex items-center justify-between px-2 pointer-events-none">
                                    <button 
                                        className="p-2 bg-white/50 backdrop-blur-sm rounded-xl shadow-md cursor-pointer hover:bg-white/40 transition-all pointer-events-auto opacity-0 group-hover:opacity-100"
                                        onClick={() => setActiveImg((prev)=> (prev - 1 + product.imageURLs.length) % product.imageURLs.length)}
                                    >
                                        <ChevronLeft className="size-6 text-slate-700" />
                                    </button>
                                    <button 
                                        className="p-2 bg-white/50 backdrop-blur-sm rounded-xl shadow-md cursor-pointer hover:bg-white/40 transition-all pointer-events-auto opacity-0 group-hover:opacity-100"
                                        onClick={() => setActiveImg((prev)=> (prev+1) % product.imageURLs.length)}
                                    >
                                        <ChevronRight className="size-6 text-slate-700" />
                                    </button>
                                </div>
                            )}
                        </div>
                        <div className="flex gap-2 overflow-x-auto pb-2">
                            {product.imageURLs.map((img, idx) => (
                                <div key={idx} onClick={()=> setActiveImg(idx)} className={`size-16 rounded-lg p-1 flex-shrink-0 cursor-pointer hover:border-blue-500 transition-all 
                                    ${idx === activeImg ? "border-4 border-blue-500" : "border"}`}>
                                    <img src={img === "placeholder.jpg" ? "/placeholder.jpg" : img} className="w-full h-full object-contain" />
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Product inof */}
                    <div className="lg:col-span-7 flex flex-col gap-4">
                        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex flex-col gap-4">
                            <h1 className="text-2xl font-bold text-slate-900 leading-tight">
                                {product.name}
                            </h1>
                            
                            <div className="flex items-center justify-between">
                                <span className={`px-4 py-1.5 rounded-xl font-bold text-sm ${product.isInStock ? 'bg-green-100 text-green-600 border-green-700 border-2' : 'bg-gray-100 text-gray-500'}`}>
                                    {product.isInStock ? 'Є в наявності' : 'Немає в наявності'}
                                </span>
                                <div className="flex items-center gap-1">
                                    <div className="flex text-yellow-400">
                                        {[...Array(5)].map((_, i) => (
                                                        <Star
                                                          key={i}
                                                          className={`size-6 ${i < product.rating ? "fill-yellow-400 text-yellow-400" : "fill-gray-200 text-gray-200"}`}
                                                        />
                                        ))}
                                    </div>
                                    <span className="text-gray-400 text-lg ml-2">
                                        <MessageCircle className="inline size-6 mr-2 mb-1" />
                                        {product.reviewsCount} {pluralizeReviews(product.reviewsCount)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
                            <div className="flex items-center gap-4">
                                {product.oldPrice && (
                                    <span className="text-gray-400 line-through text-lg">{formatPrice(product.oldPrice)} ₴</span>
                                )}
                                {product.oldPrice && (
                                    <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-lg font-bold">
                                        -{Math.round((1 - product.price / product.oldPrice) * 100)}%
                                    </span>
                                )}
                            </div>
                            <div className={`text-4xl mb-4 font-bold ${product.oldPrice ? "text-red-600" : "text-slate-900"}`}>
                                {formatPrice(product.price)} ₴
                            </div>
                            
                            <div className="flex gap-2">
                                <button 
                                    onClick={handleAddToCart}
                                    disabled={!product.isInStock}
                                    className={`flex-1 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 
                                    ${product.isInStock 
                                        ? "bg-slate-900 text-white hover:bg-slate-800 transition-all active:scale-95 cursor-pointer" 
                                        : "bg-gray-100 text-gray-400 cursor-not-allowed"}`}>
                                    <svg className="size-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm-8 2a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z"/></svg>
                                    Купити
                                </button>
                                <button 
                                    className={`p-4 rounded-md shadow-sm transition-all duration-200 cursor-pointer border border-gray-100
                                    ${isInWishlist 
                                        ? "bg-red-500 text-white hover:bg-red-600 border-red-500" 
                                        : "bg-white text-slate-600 hover:text-red-500 hover:bg-red-50"}`}
                                    onClick={handleAddToWishlist}
                                >
                                    <Heart className={`size-6`} />
                                </button>
                                <button 
                                    className={`p-4 rounded-md shadow-sm transition-all duration-200 cursor-pointer border border-gray-100
                                    ${isInComparison 
                                        ? "bg-yellow-400 text-white hover:bg-yellow-500 border-yellow-400" 
                                        : "bg-white text-slate-600 hover:text-blue-500 hover:bg-blue-50"}`}
                                    onClick={handleAddToComparison}
                                >
                                    <Scale className="size-6" />
                                </button>
                            </div>
                        </div>

                        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm flex-grow">
                            <h3 className="text-xl font-bold mb-4 text-center border-b pb-2">Опис</h3>
                            <p className="text-slate-700 leading-relaxed text-sm">
                                {product.description || "Пропонуємо до Вашої уваги " + product.name}
                            </p>
                        </div>
                    </div>
                </div>

                <div className='grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8 items-start'>
                    <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-gray-100 shadow-sm relative overflow-hidden">
                        <h3 className="text-xl font-bold mb-6 text-center bg-white">Характеристики</h3>
                        <table className="w-full text-sm">
                            <tbody>
                                {product.productSpecifications.map((spec, idx) => (
                                    <tr key={idx} className={`border-t border-gray-400 ${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}>
                                        <td className="p-4 text-lg text-slate-500 font-medium w-2/3">{spec.name}:</td>
                                        <td className="p-4 text-base text-slate-900 font-medium text-right">{spec.value}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="lg:col-span-7 bg-white rounded-3xl border border-gray-100 shadow-sm mb-8 overflow-hidden">
                        <ReviewsSection productId={product.id} currentUser={user}/>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProductDetailsPage;