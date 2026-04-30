import { Search, Heart, Scale, ShoppingCart, User, Menu, X, ChevronRight } from "lucide-react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import agent from "../../api/axios";

function Header() {
    const [isCatalogOpen, setIsCatalogOpen] = useState(false);
    const [categories, setCategories] = useState([]);
    const [activeCategory, setActiveCategory] = useState(null);
    const [searchQuery, setSearchQuery] = useState("");
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { user } = useAuth();

    const [counts, setCounts] = useState({ wishlist: 0, comparison: 0, cart: 0 });

    useEffect(() => {
        const queryFromUrl = searchParams.get("Search");
        if (queryFromUrl) {
            setSearchQuery(queryFromUrl);
        } else {
            setSearchQuery("");
        }
    }, [searchParams]);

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
            setIsCatalogOpen(false);
        }
    };

    const handleMobileSearchClick = () => {
        if (searchQuery.trim()) {
            navigate(`/search?Search=${encodeURIComponent(searchQuery.trim())}`);
            setIsCatalogOpen(false);
        }
    };

    const handleMainCategoryClick = (cat) => {
        const isMobile = window.innerWidth < 768;

        if (isMobile) {
            if (activeCategory?.id !== cat.id) {
                setActiveCategory(cat);
            } else {
                setIsCatalogOpen(false);
                navigate(`/search?CategoryId=${cat.id}`);
            }
        } else {
            setIsCatalogOpen(false);
            navigate(`/search?CategoryId=${cat.id}`);
        }
    };

    const handleSubCategoryClick = (categoryId) => {
        setIsCatalogOpen(false);
        navigate(`/search?CategoryId=${categoryId}`);
    };

    return (
        <>
            <header className="sticky top-0 z-50 w-full border-b border-gray-200 bg-white/80 backdrop-blur-md">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center gap-2 md:gap-6">
                        <Link to="/" className="shrink-0 hover:opacity-80 transition-opacity md:hidden mr-auto">
                            <h1 className="text-xl font-bold text-blue-600">PCbitStore</h1>
                        </Link>

                        <Link to="/" className="shrink-0 hover:opacity-80 transition-opacity hidden md:block">
                            <h1 className="text-2xl font-bold text-blue-600">PCbitStore</h1>
                        </Link>

                        <Button
                            variant={"default"}
                            className="gap-2 cursor-pointer z-50 order-first md:order-none"
                            onClick={() => setIsCatalogOpen(!isCatalogOpen)}
                        >
                            {isCatalogOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                            <span className="hidden sm:inline">Каталог</span>
                        </Button>

                        {/* Десктопний пошук */}
                        <div className="flex-1 max-w-2xl relative hidden md:block">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                            <Input
                                type="search"
                                placeholder="Знайти товар..."
                                className="w-full pl-10 pr-12 py-2 rounded-xl border-gray-200 bg-gray-50 focus-visible:bg-white"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onKeyDown={handleSearch}
                            />
                        </div>

                        <div className="flex items-center gap-1 md:gap-2 ml-auto">
                            <Link to="/wishlist"><Button variant="ghost" size="icon" className="relative cursor-pointer"><Heart className="size-5" />{user && counts.wishlist > 0 && <Badge className="absolute -top-1 -right-1 size-5 flex items-center justify-center p-0 text-[10px] rounded-full bg-blue-600 text-white">{counts.wishlist}</Badge>}</Button></Link>
                            <Link to="/comparison"><Button variant="ghost" size="icon" className="relative cursor-pointer"><Scale className="size-5" />{user && counts.comparison > 0 && <Badge className="absolute -top-1 -right-1 size-5 flex items-center justify-center p-0 text-[10px] rounded-full bg-blue-600 text-white">{counts.comparison}</Badge>}</Button></Link>
                            <Link to="/cart"><Button variant="ghost" size="icon" className="relative cursor-pointer"><ShoppingCart className="size-5" />{user && counts.cart > 0 && <Badge className="absolute -top-1 -right-1 size-5 flex items-center justify-center p-0 text-[10px] rounded-full bg-blue-600 text-white">{counts.cart}</Badge>}</Button></Link>
                            {user ? (
                                <Link to="/account" className="flex items-center gap-2 text-slate-900 hover:opacity-80 transition-opacity px-2">
                                    <User className="size-6 stroke-[1.5]" />
                                    <span className="text-base font-medium hidden md:inline">Кабінет</span>
                                </Link>
                            ) : (
                                <Link to="/account/authorization">
                                    <Button className="gap-2 bg-blue-600 hover:bg-blue-700 text-white p-2 md:px-4"><User className="size-5" /><span className="hidden md:inline">Увійти</span></Button>
                                </Link>
                            )}
                        </div>
                    </div>
                </div>

                <div className="md:hidden border-t border-gray-100 bg-white px-4 py-3">
                    <div className="relative flex items-center">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                        <Input
                            type="search"
                            placeholder="Знайти товар..."
                            className="w-full pl-10 pr-12 py-2 rounded-xl border-gray-200 bg-gray-50 focus-visible:bg-white"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={handleSearch}
                        />
                        <button 
                            onClick={handleMobileSearchClick}
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-blue-500 text-white rounded-lg"
                        >
                            <ChevronRight className="size-4" />
                        </button>
                    </div>
                </div>
            </header>

            {isCatalogOpen && (
                <div className="fixed inset-0 z-40 top-32 md:top-15">
                    <div 
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" 
                        onClick={() => setIsCatalogOpen(false)}
                    ></div>

                    <div className="absolute top-0 left-0 w-full h-full bg-white shadow-2xl flex flex-col md:flex-row overflow-hidden">
                        <div className="w-full md:w-80 border-b md:border-b-0 md:border-r border-gray-100 bg-gray-50/50 py-4 overflow-y-auto max-h-[40vh] md:max-h-full">
                            {categories.map((cat) => (
                                <button
                                    key={cat.id}
                                    onMouseEnter={() => {
                                        if (window.innerWidth >= 768) {
                                            setActiveCategory(cat);
                                        }
                                    }}
                                    onClick={() => handleMainCategoryClick(cat)}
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

                        <div className="flex-1 p-4 md:p-8 overflow-y-auto bg-white pb-32 md:pb-8">
                            {activeCategory && (
                                <div>
                                    <h3 
                                        className="text-lg md:text-xl font-bold text-slate-900 mb-4 md:mb-6 pb-2 cursor-pointer hover:text-blue-600 transition-colors inline-block"
                                        onClick={() => handleSubCategoryClick(activeCategory.id)}
                                    >
                                        {activeCategory.name}
                                    </h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-3 md:gap-y-4 gap-x-4 md:gap-x-8">
                                        {activeCategory.children?.map((subCat) => (
                                            <button
                                                key={subCat.id}
                                                onClick={() => handleSubCategoryClick(subCat.id)}
                                                className="text-slate-600 hover:text-blue-600 text-base md:text-lg transition-colors text-left flex items-center group cursor-pointer"
                                            >
                                                {subCat.name}
                                            </button>
                                        ))}
                                        {(!activeCategory.children || activeCategory.children.length === 0) && (
                                            <p className="text-slate-600 text-base md:text-lg">В цій категорії немає підкатегорій</p>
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