import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import agent from '../../../api/axios';
import { formatPrice } from '../../../utils/formatting';
import { ChevronLeft, ChevronRight, Plus, Trash2, Save } from 'lucide-react';
import { pluralizeReviews } from '../../../utils/pluralize';

export default function ProductsAdminPage() {
    const [productsData, setProductsData] = useState({ items: [], totalPages: 0, totalCount: 0 });
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState(null); 
    const [expandedProductId, setExpandedProductId] = useState(null);
    const [editStockData, setEditStockData] = useState({}); 
    const [editDiscountData, setEditDiscountData] = useState({}); 
    const [errors, setErrors] = useState({});

    const filterButtons = [
        { id: null, label: "Всі" },
        { id: 'In Stock', label: "В наявності" },
        { id: 'Out of Stock', label: "Немає в наявності" }, 
        { id: 'Deleted', label: "Видалені" },
    ];

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        try {
            let url = `/product/admin?PageNumber=${page}&PageSize=10`;
            if (status) url += `&Status=${status}`;
            
            const response = await agent.get(url);
            setProductsData(response.data); 
        } catch (ex) {
            console.error("Помилка завантаження товарів:", ex);
        } finally {
            setLoading(false);
        }
    }, [page, status]);

    useEffect(() => { fetchProducts(); }, [fetchProducts]);

    const handleUpdateStock = async (productId) => {
        if (!window.confirm("Ви впевнені, що хочете оновити кількість цього товару на складі?")) {
            return;
        }
        setErrors(prev => ({ ...prev, [productId]: null }));
        const newStock = editStockData[productId]?.stock;
        if (newStock === undefined) return;

        try {
            await agent.patch(`/product/${productId}/stock`, { stock: parseInt(newStock) });
            fetchProducts();
        } catch (ex) {
            const msg = ex.response?.data?.errors?.Stock?.[0] || ex.response?.data || "Помилка оновлення кількості";
            setErrors(prev => ({ ...prev, [productId]: msg }));
        }
    };

    const handleUpdateDiscount = async (productId, priceValue) => {
        if (priceValue === undefined) return;

        if (!window.confirm("Ви впевнені, що хочете змінити акційну ціну?")) {
            return;
        }

        setErrors(prev => ({ ...prev, [productId]: null }));

        try {
            
            await agent.patch(`/product/${productId}/discount`, { discountedPrice: priceValue ? parseFloat(priceValue) : null });
            
            setEditDiscountData(prev => {
                const newData = { ...prev };
                delete newData[productId];
                return newData;
            });

            await fetchProducts();
        } catch (ex) {
            const msg = ex.response?.data?.errors?.DiscountedPrice?.[0] || ex.response?.data || "Помилка оновлення";
            setErrors(prev => ({ ...prev, [productId]: msg }));
        }
    };

    const handleDeleteProduct = async (id) => {
        if (!window.confirm("Ви впевнені, що хочете видалити цей товар?")) return;
        try {
            await agent.delete(`/product/${id}`);
            fetchProducts();
        } catch (ex) {
            alert(ex.response?.data || "Помилка при видаленні");
        }
    };

    const handleRestoreProduct = async (id) => {
        try {
            await agent.post(`/product/${id}/restore`);
            fetchProducts();
        } catch (ex) {
            alert(ex.response?.data || "Помилка при відновленні");
        }
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h1 className="text-3xl font-black text-slate-900">Управління товарами</h1>
                <div className="flex items-center gap-3">
                    <Link 
                        to="/admin/products/create" 
                        className="flex items-center gap-2 bg-blue-700 text-white px-4 py-2 rounded-xl font-bold hover:bg-blue-800 transition-all"
                    >
                        <Plus size={20} /> Додати товар
                    </Link>
                    <div className="flex bg-gray-200/50 p-1 rounded-xl shadow-inner overflow-x-auto">
                        {filterButtons.map((t) => (
                            <button
                                key={String(t.id)}
                                onClick={() => {setStatus(t.id); setPage(1);}}
                                className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all whitespace-nowrap ${
                                    status === t.id ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                                }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-4">
                {loading ? (
                    <div className="p-20 text-center text-gray-400 font-bold animate-pulse">Завантаження...</div>
                ) : productsData.items.length > 0 ? (
                    productsData.items.map((product) => (
                        <div key={product.id} className={`border rounded-2xl overflow-hidden transition-all ${
                            product.isDeleted 
                            ? "bg-gray-50 border-gray-200 opacity-75" 
                            : "bg-white border-gray-200 shadow-sm hover:shadow-md"
                        }`}>
                            <div 
                                className="p-4 md:p-6 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/50"
                                onClick={() => setExpandedProductId(expandedProductId === product.id ? null : product.id)}
                            >
                                <div className="flex items-center gap-4">
                                    <div className="size-16 bg-slate-50 rounded-xl overflow-hidden border border-gray-100 p-1 relative">
                                        <img 
                                            src={product.mainImage || "/placeholder.jpg"} 
                                            alt="" 
                                            className="w-full h-full object-contain"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-sm font-bold text-slate-900 line-clamp-1 max-w-[300px]">{product.name}</h3>
                                            {product.isDeleted && (
                                                <span className="px-2 py-0.5 bg-gray-200 text-gray-600 text-[9px] font-black uppercase rounded">Видалено</span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${product.isInStock ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                                {product.isInStock ? 'В наявності' : 'Немає в наявності'}
                                            </span>
                                            <span className="text-[10px] text-gray-400 font-bold uppercase">{product.categoryName}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="hidden lg:flex flex-col gap-1 text-center">
                                    <span className="text-xs text-gray-400 uppercase font-bold tracking-tight">На складі</span>
                                    <span className={`text-sm font-bold ${product.stock === 0 ? 'text-red-500' : 'text-slate-700'}`}>
                                        {product.stock} шт.
                                    </span>
                                </div>

                                <div className="flex items-center gap-8">
                                    <div className="text-right flex flex-col items-end justify-center min-w-[100px]">
                                        <div className="text-[10px] text-gray-400 uppercase font-bold">Ціна</div>
                                        <div className="flex flex-col leading-tight">
                                            {product.oldPrice && (
                                                <div className="flex items-center gap-1.5 justify-end">
                                                    <span className="text-gray-400 line-through text-[11px] font-medium">{formatPrice(product.oldPrice)} ₴</span>
                                                    <span className="bg-red-500 text-white text-[11px] px-1 py-0.5 rounded font-black">
                                                        -{Math.round((1 - product.price / product.oldPrice) * 100)}%
                                                    </span>
                                                </div>
                                            )}
                                            <div className={`font-bold text-lg ${product.oldPrice ? "text-red-600" : "text-slate-900"}`}>
                                                {formatPrice(product.price)} ₴
                                            </div>
                                        </div>
                                    </div>
                                    <ChevronRight className={`text-gray-300 transition-transform duration-300 ${expandedProductId === product.id ? 'rotate-90' : ''}`} />
                                </div>
                            </div>

                            {expandedProductId === product.id && (
                                <div className="p-6 border-t border-gray-100 bg-slate-50/30 animate-in slide-in-from-top-2">
                                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                                        <div className="xl:col-span-2 space-y-6">
                                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                                                <h4 className="font-bold text-gray-900 border-b pb-2 mb-2">Опис</h4>
                                                <p className="text-xs text-slate-600 leading-relaxed">{product.description || "Опис відсутній"}</p>
                                            </div>
                                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm">
                                                <h4 className="font-bold text-gray-900 border-b pb-2 mb-4">Характеристики</h4>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                                                    {product.productSpecifications?.length > 0 ? (
                                                        product.productSpecifications.map((spec, i) => (
                                                            <div key={i} className="flex justify-between border-b border-gray-50 py-1">
                                                                <span className="text-xs text-gray-500">{spec.name}</span>
                                                                <span className="text-xs font-bold text-slate-800">{spec.value}</span>
                                                            </div>
                                                        ))
                                                    ) : <p className="text-xs text-slate-400 italic">Характеристики не вказані</p>}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                                                <h4 className="font-bold text-gray-900 border-b pb-2">Керування</h4>
                                                <div className="flex flex-col gap-2">
                                                    {product.isDeleted ? (
                                                        <button 
                                                            onClick={() => handleRestoreProduct(product.id)}
                                                            className="w-full py-2.5 bg-green-600 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-green-700 transition-all"
                                                        >
                                                            Відновити товар
                                                        </button>
                                                    ) : (
                                                        <div className="space-y-5">
                                                            <div className="space-y-2">
                                                                <label className="text-xs font-bold text-gray-400 uppercase">Змінити кількість на складі</label>
                                                                <div className="flex gap-2">
                                                                    <input 
                                                                        type="number"
                                                                        min={0}
                                                                        placeholder="Кількість на складі"
                                                                        value={editStockData[product.id]?.stock ?? product.stock}
                                                                        onChange={(e) => {
                                                                            const val = e.target.value;
                                                                            const safeVal = val === "" ? "" : Math.abs(parseInt(val)).toString();
                                                                            setEditStockData({ ...editStockData, [product.id]: { ...editStockData[product.id], stock: safeVal } });
                                                                        }}
                                                                        onKeyDown={(e) => { if (e.key === '-' || e.key === 'e') e.preventDefault(); }} // Блокує натискання клавіші мінус
                                                                        className="flex-1 p-2 bg-slate-50 border border-gray-200 rounded-lg text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500"
                                                                    />
                                                                    <button onClick={() => handleUpdateStock(product.id)} title='Зберегти' className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all">
                                                                        <Save size={18} />
                                                                    </button>
                                                                </div>
                                                            </div>

                                                            <div className="space-y-2">
                                                                <label className="text-[10px] font-black uppercase text-gray-400">Встановити акційну ціну</label>
                                                                <div className="flex gap-2 items-center">
                                                                    <input 
                                                                        type="number"
                                                                        min={0}
                                                                        step="1"
                                                                        placeholder={product.oldPrice ? "Стерти = прибрати" : "Ціна знижки"}
                                                                        className="w-full min-w-0 p-2 bg-slate-50 border border-gray-200 rounded-lg text-sm font-bold outline-none focus:ring-2 focus:ring-blue-500"
                                                                        value={editDiscountData[product.id]?.price ?? (product.oldPrice ? product.price : "")}
                                                                        onChange={(e) => {
                                                                            const val = e.target.value;
                                                                            const safeVal = val === "" ? "" : Math.abs(parseFloat(val)).toString();
                                                                            setEditDiscountData({ ...editDiscountData, [product.id]: { price: safeVal } });
                                                                        }}
                                                                        onKeyDown={(e) => { if (e.key === '-' || e.key === 'e') e.preventDefault(); }}
                                                                    />
                                                                    <button 
                                                                        onClick={() => handleUpdateDiscount(product.id, editDiscountData[product.id]?.price ?? (product.oldPrice ? product.price : ""))} 
                                                                        className="flex-shrink-0 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all shadow-sm"
                                                                        title="Зберегти"
                                                                    >
                                                                        <Save size={18} />
                                                                    </button>
                                                                    <button 
                                                                        onClick={() => handleUpdateDiscount(product.id, null)} 
                                                                        className="flex-shrink-0 p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all shadow-sm"
                                                                        title="Прибрати знижку"
                                                                    >
                                                                        <Trash2 size={18} />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                            <Link 
                                                                to={`/admin/products/edit/${product.id}`}
                                                                className="w-full py-2.5 bg-slate-900 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all shadow-sm"
                                                            >
                                                                Редагувати
                                                            </Link>
                                                            {/* <Link 
                                                                to={`/product/${product.id}`}
                                                                className="w-full py-2.5 bg-white border border-gray-200 text-slate-700 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-gray-50 transition-all shadow-sm"
                                                            >
                                                                Подивитись на сайті
                                                            </Link> */}
                                                            <button 
                                                                onClick={() => handleDeleteProduct(product.id)}
                                                                className="w-full py-2.5 mt-2 bg-red-50 text-red-600 border border-red-100 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-red-100 transition-all"
                                                            >
                                                                Видалити товар
                                                            </button>
                                                            {errors[product.id] && (
                                                                <div className="mt-2 p-3 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-600 animate-in fade-in">
                                                                    <span className="text-[10px] font-bold leading-tight">{errors[product.id]}</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4"> 
                                                <div className="font-bold text-gray-900 border-b pb-2">Рейтинг</div>
                                                <div className="text-2xl font-black">{product.rating} / 5
                                                    <span className="text-sm text-gray-500 font-bold ml-2">({product.reviewsCount} {pluralizeReviews(product.reviewsCount)})</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                ) : (
                    <div className="p-20 text-center flex flex-col items-center gap-3 bg-white rounded-2xl border border-dashed border-gray-300">
                        <p className="text-gray-400 font-bold">Товарів не знайдено</p>
                    </div>
                )}
            </div>

            {/* Pagination */}
            {productsData.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8 pt-6">
                    <button 
                        disabled={page === 1}
                        onClick={() => setPage(page - 1)}
                        className="p-2 rounded-xl bg-white border border-gray-200 shadow-sm disabled:opacity-30 hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <span className="bg-blue-50 text-blue-600 px-4 py-2 rounded-xl text-sm font-black border border-blue-100">
                        {page} / {productsData.totalPages}
                    </span>
                    <button 
                        disabled={page === productsData.totalPages}
                        onClick={() => setPage(page + 1)}
                        className="p-2 rounded-xl bg-white border border-gray-200 shadow-sm disabled:opacity-30 hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            )}
        </div>
    );
}