import { useState, useEffect } from 'react';
import { Link } from "react-router-dom";
import { ProductGrid } from "../components/ui/ProductGrid";
import agent from "../../api/axios";

function FavouritesPage() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const response = await agent.get("/wishlist");
                setProducts(response.data);
                const ids = response.data.map(p => p.id);
                localStorage.setItem("wishlistProducts", JSON.stringify(ids));
                window.dispatchEvent(new Event("storage_updated"));
            } catch (ex) {
                console.error("Error fetching favourite products:", ex);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    useEffect(() => {
        const handleSync = () => {
            const currentWishlistIds = JSON.parse(localStorage.getItem("wishlistProducts") || "[]");
            setProducts(prevProducts => 
                prevProducts.filter(product => currentWishlistIds.includes(product.id))
            );
        };
        window.addEventListener("storage_updated", handleSync);

        return () => window.removeEventListener("storage_updated", handleSync);
    }, []);

    if(loading){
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
    }
    if(products.length === 0){
        return(
        <div className="w-full min-h-screen bg-slate-50">
            <div className="container mx-auto px-6 py-8">
                
                {/* Breadcrumbs */}
                <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                    <Link to="/" className="hover:underline">Головна</Link>
                    <span>&gt;</span>
                    <span className="text-gray-600 font-medium">Список бажань</span>
                </nav>

                {/* Title */}
                <h1 className="text-4xl font-bold text-slate-950 mb-10 md:mb-12">
                    Список бажань
                </h1>

                <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-16 text-center">
                    <div className="max-w-md mx-auto">
                        <h2 className="text-2xl font-medium text-gray-600 mb-4">Ваш список бажань порожній</h2>
                    </div>
                </div>
            </div>
        </div>
    )}

    return (
        <div className="w-full min-h-screen bg-slate-50">
            <div className="container mx-auto px-6 py-8">
                
                {/* Breadcrumbs */}
                <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                    <Link to="/" className="hover:underline">Головна</Link>
                    <span>&gt;</span>
                    <span className="text-gray-600 font-medium">Список бажань</span>
                </nav>

                {/* Title */}
                <h1 className="text-4xl font-bold text-slate-950 mb-10 md:mb-12">
                    Список бажань
                </h1>

                <div className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden">
                    <ProductGrid title={"Кількість товарів: " + products.length} products={products} />
                </div>
                
            </div>
        </div>
    );
}

export default FavouritesPage;