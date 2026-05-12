import { Link, useSearchParams } from 'react-router-dom'
import { useState, useEffect } from 'react'
import agent from '../../api/axios'
import qs from 'qs'
import { ProductCard } from '../components/ui/ProductCard'
import { ChevronRight, SlidersHorizontal, ChevronDown, ChevronUp, Check, RotateCcw, X } from 'lucide-react'
import { pluralizeProducts } from '../../utils/pluralize'
import { usePageTitle } from '../hooks/usePageTitle'

function SearchPage() {
    usePageTitle("Пошук товарів");
    const [searchParams, setSearchParams] = useSearchParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [openSections, setOpenSections] = useState({ price: true, categories: true });
    const [localFilters, setLocalFilters] = useState({});
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    
    const currentFilters = qs.parse(searchParams.toString(), { ignoreQueryPrefix: true }) || {};

    useEffect(() => {
        setLocalFilters(currentFilters);
        const fetchProducts = async () => {
            setLoading(true);
            try {
                const queryString = qs.stringify(currentFilters, { 
                    arrayFormat: 'repeat', 
                    encode: false,
                    skipNulls: true 
                });
                const response = await agent.get(`/product?${queryString}`);
                setData(response.data);
            } catch (ex) {
                console.error("Помилка пошуку:", ex);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, [searchParams]);

    useEffect(() => {
        if (showMobileFilters) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }
        return () => { document.body.style.overflow = 'auto'; };
    }, [showMobileFilters]);

    const applyFilters = () => {
        const clean = { ...localFilters };
        if (clean.Specifications && Object.keys(clean.Specifications).length === 0) {
            delete clean.Specifications;
        }
        clean.PageNumber = 1;

        setSearchParams(qs.stringify(clean, { arrayFormat: 'repeat', encode: false }));
        setShowMobileFilters(false);
    };

    const resetFilters = () => {
        const resetObj = {};
        if (currentFilters.Search) 
            resetObj.Search = currentFilters.Search;
        if (currentFilters.CategoryId) 
            resetObj.CategoryId = currentFilters.CategoryId;
        
        setSearchParams(qs.stringify(resetObj, { arrayFormat: 'repeat', encode: false }));
        setLocalFilters(resetObj);
    };

    const handleLocalSpecToggle = (key, value) => {
        const specs = { ...(localFilters.Specifications || {}) };
        let currentValues = specs[key] || [];
        if (!Array.isArray(currentValues)) currentValues = [currentValues];
        
        const newValues = currentValues.includes(value)
            ? currentValues.filter(v => v !== value)
            : [...currentValues, value];

        if (newValues.length === 0) 
            delete specs[key];
        else 
            specs[key] = newValues;

        setLocalFilters({ ...localFilters, Specifications: specs });
    };

    const toggleSection = (section) => {
        setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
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

    if (!data) return null;

    return (
        <div className="w-full min-h-screen bg-slate-50 pb-20 relative">
            <div className="max-w-[1600px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
                <nav className="flex flex-wrap items-center gap-1 sm:gap-2 text-xs sm:text-sm text-gray-400 mb-6">
                    <Link to="/" className="hover:underline">Головна</Link>
                    <ChevronRight size={14} />
                    <span className="text-gray-600 font-medium truncate max-w-[200px] sm:max-w-none">
                        {currentFilters.Search ? `Пошук: ${currentFilters.Search}` : "Пошук"}
                    </span>
                </nav>

                <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
                    {showMobileFilters && (
                        <div 
                            className="fixed inset-0 bg-black/50 z-40 lg:hidden transition-opacity"
                            onClick={() => setShowMobileFilters(false)}
                        />
                    )}

                    <aside className={`
                        fixed inset-y-0 left-0 z-50 w-[85%] max-w-xs bg-white overflow-y-auto transform transition-transform duration-300 ease-in-out
                        lg:relative lg:translate-x-0 lg:w-72 lg:flex-shrink-0 lg:z-auto lg:bg-transparent lg:overflow-visible
                        ${showMobileFilters ? "translate-x-0" : "-translate-x-full"}
                    `}>
                        <div className="bg-white lg:rounded-xl lg:border border-gray-200 p-5 sm:p-6 lg:shadow-sm sticky top-0 lg:top-24 min-h-screen lg:min-h-0">
                            
                            <div className="flex items-center justify-between mb-6 pb-4 lg:pb-0 border-b border-gray-100 lg:border-none">
                                <h2 className="text-lg sm:text-xl font-bold flex items-center gap-2">
                                    <SlidersHorizontal size={20} /> Фільтри
                                </h2>
                                <div className="flex items-center gap-4">
                                    <button 
                                        onClick={resetFilters}
                                        className="text-xs sm:text-sm text-blue-600 hover:underline flex items-center gap-1 cursor-pointer"
                                    >
                                        <RotateCcw size={14}/> Скинути
                                    </button>
                                    
                                    <button 
                                        className="lg:hidden p-1.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200"
                                        onClick={() => setShowMobileFilters(false)}
                                    >
                                        <X size={18} />
                                    </button>
                                </div>
                            </div>

                            <button 
                                onClick={applyFilters}
                                className="w-full mb-6 py-3 bg-blue-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-blue-700 transition-all cursor-pointer active:scale-95"
                            >
                                <Check size={18}/> Застосувати
                            </button>

                            {data.filterOptions?.subCategories?.length > 0 && (
                                <div className="mb-4">
                                    <button 
                                        onClick={() => toggleSection('categories')}
                                        className="flex items-center justify-between w-full font-semibold py-2 text-sm sm:text-base"
                                    >
                                        Підкатегорії {openSections.categories ? <ChevronUp size={18}/> : <ChevronDown size={18}/>}
                                    </button>
                                    
                                    {openSections.categories && (
                                        <div className="flex flex-col gap-1 mt-2">
                                            {data.filterOptions.subCategories.map(sub => (
                                                <button
                                                    key={sub.id}
                                                    onClick={() => {
                                                        setSearchParams({ CategoryId: sub.id });
                                                        setShowMobileFilters(false);
                                                    }}
                                                    className="text-sm text-slate-600 ml-1 py-1.5 flex items-center gap-2 text-left transition-colors cursor-pointer hover:text-black"
                                                >
                                                    <span className={Number(currentFilters.CategoryId) === sub.id ? "font-bold text-blue-600" : ""}>
                                                        {sub.name}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                    <div className="border-b border-gray-100 mt-4"></div>
                                </div>
                            )}

                            <div className="mb-4">
                                <button 
                                    onClick={() => toggleSection('price')}
                                    className="flex items-center justify-between w-full font-semibold py-2 text-sm sm:text-base"
                                >
                                    Ціна {openSections.price ? <ChevronUp size={18}/> : <ChevronDown size={18}/>}
                                </button>
                                
                                {openSections.price && (
                                    <div className="flex items-center gap-2 mt-3 animate-in fade-in slide-in-from-top-1 pb-2">
                                        <input 
                                            type="number"
                                            min={0}
                                            value={localFilters.MinPrice || ''}
                                            placeholder={data.filterOptions?.minPrice || 0}
                                            className="w-full bg-slate-50 border border-gray-200 rounded-lg p-2 text-sm outline-none focus:ring-1 focus:ring-blue-500"
                                            onChange={(e) => setLocalFilters({...localFilters, MinPrice: e.target.value})}
                                            onKeyDown={(e) => {
                                                if (['-', '+', 'e', 'E'].includes(e.key)) {
                                                    e.preventDefault();
                                                }
                                            }}
                                        />
                                        <span className="text-gray-300">—</span>
                                        <input 
                                            type="number"
                                            min={0}
                                            value={localFilters.MaxPrice || ''}
                                            placeholder={data.filterOptions?.maxPrice || 99999}
                                            className="w-full bg-slate-50 border border-gray-200 rounded-lg p-2 text-sm outline-none focus:ring-1 focus:ring-blue-500"
                                            onChange={(e) => setLocalFilters({...localFilters, MaxPrice: e.target.value})}
                                            onKeyDown={(e) => {
                                                if (['-', '+', 'e', 'E'].includes(e.key)) {
                                                    e.preventDefault();
                                                }
                                            }}
                                        />
                                    </div>
                                )}
                            </div>

                            {data.filterOptions?.specifications && Object.entries(data.filterOptions.specifications).map(([key, values]) => {
                                const isOpen = openSections[key] ?? true;
                                const activeSpecs = localFilters.Specifications?.[key] || [];
                                const activeArray = Array.isArray(activeSpecs) ? activeSpecs : [activeSpecs];

                                const sortedValues = [...values].sort((a, b) => 
                                    String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' })
                                );

                                return (
                                    <div key={key} className="border-t border-gray-100 pt-2 mb-2">
                                        <button 
                                            onClick={() => toggleSection(key)}
                                            className="flex items-center justify-between w-full font-semibold py-3 text-left text-sm sm:text-base"
                                        >
                                            {key} {isOpen ? <ChevronUp size={18}/> : <ChevronDown size={18}/>}
                                        </button>
                                        
                                        {isOpen && (
                                            <div className="space-y-3 pb-4 max-h-56 overflow-y-auto custom-scrollbar animate-in fade-in slide-in-from-top-1">
                                                {sortedValues.map(val => (
                                                    <label key={val} className="flex items-start gap-3 cursor-pointer group">
                                                        <input 
                                                            type="checkbox"
                                                            className="w-5 h-5 mt-0.5 accent-blue-500 cursor-pointer shrink-0 border-gray-300 rounded"
                                                            checked={activeArray.includes(val.toString())}
                                                            onChange={() => handleLocalSpecToggle(key, val.toString())}
                                                        />
                                                        <span className="text-gray-600 group-hover:text-black transition-colors text-sm break-words leading-snug">{val}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </aside>

                    <main className="flex-1 w-full min-w-0">
                        <div className="bg-white rounded-xl border border-gray-200 p-3 sm:p-4 mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4 shadow-sm">
                            <h1 className="text-base sm:text-lg font-medium text-slate-700">
                                Знайдено <span className="font-bold text-black">{data.products?.totalCount || 0}</span> <span className="hidden sm:inline">{pluralizeProducts(data.products?.totalCount || 0)}</span>
                            </h1>
                            
                            <div className="flex items-center gap-2 w-full sm:w-auto">
                                <button 
                                    className="lg:hidden flex-1 flex justify-center items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors"
                                    onClick={() => setShowMobileFilters(true)}
                                >
                                    <SlidersHorizontal size={16} /> Фільтри
                                </button>

                                <select 
                                    className="flex-1 sm:flex-none bg-slate-50 border border-gray-200 rounded-xl px-2 sm:px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                                    value={currentFilters.SortBy || "newest"}
                                    onChange={(e) => {
                                        const next = { ...currentFilters, SortBy: e.target.value };
                                        setSearchParams(qs.stringify(next, { arrayFormat: 'repeat', encode: false }));
                                    }}
                                >
                                    <option value="newest">Найновіші</option>
                                    <option value="price_asc">Від дешевих</option>
                                    <option value="price_desc">Від дорогих</option>
                                    <option value="rating">За рейтингом</option>
                                </select>
                            </div>
                        </div>

                        {data.products?.items?.length > 0 ? (
                            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6 animate-in fade-in duration-500">
                                {data.products.items.map(product => (
                                    <div key={product.id} className="flex h-full w-full">
                                        <ProductCard product={product} />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white rounded-3xl p-10 sm:p-20 text-center border border-dashed border-gray-300">
                                <h3 className="text-xl sm:text-2xl font-bold text-slate-600">Товарів не знайдено</h3>
                                <p className="text-sm sm:text-base text-slate-400 mt-2">Змініть запит або скиньте фільтри</p>
                            </div>
                        )}

                        {data.products?.totalPages > 1 && (
                            <div className="flex flex-wrap justify-center items-center gap-2 mt-8 sm:mt-12">
                                {[...Array(data.products.totalPages)].map((_, i) => (
                                    <button
                                        key={i}
                                        onClick={() => {
                                            const next = { ...currentFilters, PageNumber: i + 1 };
                                            setSearchParams(qs.stringify(next, { arrayFormat: 'repeat', encode: false }));
                                        }}
                                        className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl font-bold transition-all text-sm sm:text-base ${
                                            (Number(currentFilters.PageNumber) || 1) === i + 1
                                            ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                                            : "bg-white text-slate-600 hover:bg-blue-50 border border-gray-200"
                                        }`}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}

export default SearchPage;