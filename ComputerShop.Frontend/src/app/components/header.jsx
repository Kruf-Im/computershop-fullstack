import { Search, Heart, Scale, ShoppingCart, User, Menu, X, ChevronRight } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import agent from "../../api/axios";

function Header() {
    const [isCatalogOpen, setIsCatalogOpen] = useState(false);
    const [categories, setCategories] = useState([]);
    const [activeCategory, setActiveCategory] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const navigate = useNavigate();
    const { user } = useAuth();

    const [counts, setCounts] = useState({ wishlist: 0, comparison: 0, cart: 0 });
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await agent.get("/Category");
                setCategories(response.data);
                if (response.data.length > 0) setActiveCategory(response.data[0]);
            } catch (err) {
                console.error("Помилка завантаження категорій", err);
            }
        };
        fetchCategories();
    }, []);
    const updateCounts = () => {
        const wishlist = JSON.parse(localStorage.getItem("wishlistProducts") || "[]").length;
        const comparison = JSON.parse(localStorage.getItem("comparisonProducts") || "[]").length;
        const cartData = JSON.parse(localStorage.getItem("cartCount") || "0");
        setCounts({
            wishlist,
            comparison,
            cart: typeof cartData === 'number' ? cartData : cartData.length
        });
    };

    useEffect(() => {
        updateCounts();
        window.addEventListener("storage_updated", updateCounts);
        return () => window.removeEventListener("storage_updated", updateCounts);
    }, [user]);

    const handleSearch = (e) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            navigate(`/search?Search=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery("");
            setIsCatalogOpen(false);
        }
    };

    const handleCategoryClick = (categoryId) => {
        setIsCatalogOpen(false);
        navigate(`/search?CategoryId=${categoryId}`);
    };

    return (
        <>
            <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/80 backdrop-blur-md">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center gap-6">
                        <Link to="/" className="flex-shrink-0 hover:opacity-80 transition-opacity">
                            <h1 className="text-2xl font-bold text-blue-600">PCbitStore</h1>
                        </Link>

                        <Button
                            variant={"default"}
                            className="gap-2 cursor-pointer z-50"
                            onClick={() => setIsCatalogOpen(!isCatalogOpen)}
                        >
                            <Menu className="size-5" />
                            <span>Каталог</span>
                        </Button>

                        <div className="flex-1 max-w-2xl relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                            <Input
                                type="search"
                                placeholder="Знайти товар..."
                                className="w-full pl-10 pr-4 py-2 rounded-lg border-gray-300"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={handleSearch}
                            />
                        </div>

                        <div className="flex items-center gap-2 ml-auto">
                            <Link to="/wishlist"><Button variant="ghost" size="icon" className="relative cursor-pointer"><Heart className="size-5" />{user && counts.wishlist > 0 && <Badge className="absolute -top-1 -right-1 size-5 flex items-center justify-center p-0 text-[10px] rounded-full bg-blue-600 text-white">{counts.wishlist}</Badge>}</Button></Link>
                            <Link to="/comparison"><Button variant="ghost" size="icon" className="relative cursor-pointer"><Scale className="size-5" />{user && counts.comparison > 0 && <Badge className="absolute -top-1 -right-1 size-5 flex items-center justify-center p-0 text-[10px] rounded-full bg-blue-600 text-white">{counts.comparison}</Badge>}</Button></Link>
                            <Link to="/cart"><Button variant="ghost" size="icon" className="relative cursor-pointer"><ShoppingCart className="size-5" />{user && counts.cart > 0 && <Badge className="absolute -top-1 -right-1 size-5 flex items-center justify-center p-0 text-[10px] rounded-full bg-blue-600 text-white">{counts.cart}</Badge>}</Button></Link>
                            {user ? (
                                <Link to="/account" className="flex items-center gap-2 text-slate-900 hover:opacity-80 transition-opacity px-2">
                                    <User className="size-6 stroke-[1.5]" />
                                    <span className="text-base font-medium">Кабінет</span>
                                </Link>
                            ) : (
                                <Link to="/account/authorization">
                                    <Button className="gap-2 bg-blue-600 hover:bg-blue-700 text-white"><User className="size-5" /><span>Увійти</span></Button>
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {isCatalogOpen && (
                <div className="fixed inset-0 z-40 top-[60px]">
                    <div 
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" 
                        onClick={() => setIsCatalogOpen(false)}
                    ></div>

                    {/* Content */}
                    <div className="absolute top-0 left-0 w-full max-w-5xl h-full bg-white shadow-2xl flex overflow-hidden container mx-auto">
                        <div className="w-80 border-r border-gray-100 bg-gray-50/50 py-4 overflow-y-auto">
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    onMouseEnter={() => setActiveCategory(cat)}
                                    onClick={() => handleCategoryClick(cat.id)}
                                    className={`w-full flex items-center justify-between px-6 py-3 text-left transition-colors font-medium cursor-pointer ${
                                        activeCategory?.id === cat.id 
                                        ? "bg-blue-50 text-blue-700" 
                                        : "text-slate-700 hover:bg-white"
                                    }`}
                                >
                                    {cat.name}
                                    <ChevronRight className={`size-4 ${activeCategory?.id === cat.id ? "opacity-100" : "opacity-0"}`} />
                                </button>
                            ))}
                        </div>

                        <div className="flex-1 p-8 overflow-y-auto bg-white">
                            {activeCategory && (
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900 mb-6  pb-2">
                                        {activeCategory.name}
                                    </h3>
                                    <div className="grid grid-cols-2 gap-y-4 gap-x-8">
                                        {activeCategory.children?.map((sub) => (
                                            <button
                                                key={sub.id}
                                                onClick={() => handleCategoryClick(sub.id)}
                                                className="text-slate-600 hover:text-blue-600 text-lg transition-colors text-left flex items-center group cursor-pointer"
                                            >
                                                {sub.name}
                                            </button>
                                        ))}
                                        {(!activeCategory.children || activeCategory.children.length === 0) && (
                                            <p className="text-slate-600 text-lg">В цій категорії немає підкатегорій</p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

export default Header;