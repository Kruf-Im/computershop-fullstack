import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import agent from '../../../api/axios';
import { formatPrice } from '../../../utils/formatting';
import { ChevronLeft, ChevronRight, Plus, Trash2, Save, Search } from 'lucide-react';
import { pluralizeReviews } from '../../../utils/pluralize';
import { useConfirm } from '../../context/ModalContext';
import { usePageTitle } from '../../hooks/usePageTitle';
import { getErrorMessage } from '../../../utils/apiError';

export default function ProductsAdminPage() {
    usePageTitle("Адмін - Товари");
    const [productsData, setProductsData] = useState({ items: [], totalPages: 0, totalCount: 0 });
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState(null);
    const [expandedProductId, setExpandedProductId] = useState(null);
    const [editStockData, setEditStockData] = useState({});
    const [editDiscountData, setEditDiscountData] = useState({});
    const [errors, setErrors] = useState({});
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');

    const { showConfirm } = useConfirm();

    const filterButtons = [
        { id: null, label: "Всі" },
        { id: 'In Stock', label: "В наявності" },
        { id: 'Out of Stock', label: "Немає в наявності" },
        { id: 'Deleted', label: "Видалені" },
    ];

    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedSearchQuery(searchQuery);
            setPage(1);
        }, 500);

        return () => {
            clearTimeout(handler);
        };
    }, [searchQuery]);

    const fetchProducts = useCallback(async () => {
        setLoading(true);
        try {
            let url = `/product/admin?PageNumber=${page}&PageSize=10`;
            if (status) url += `&Status=${status}`;
            if (debouncedSearchQuery) url += `&Search=${encodeURIComponent(debouncedSearchQuery)}`;

            const response = await agent.get(url);
            setProductsData(response.data);
        } catch (ex) {
            console.error("Помилка завантаження товарів:", ex);
        } finally {
            setLoading(false);
        }
    }, [page, status, debouncedSearchQuery]);

    useEffect(() => { fetchProducts(); }, [fetchProducts]);

    const handleUpdateStock = async (productId) => {
        const isConfirmed = await showConfirm({
            title: 'Оновлення складу',
            message: 'Ви впевнені, що хочете змінити кількість цього товару на складі?',
            confirmText: 'Так, змінити',
            variant: 'info'
        });
        if (!isConfirmed)
            return;
        setErrors(prev => ({ ...prev, [productId]: null }));
        const newStock = editStockData[productId]?.stock;
        if (newStock === undefined)
            return;

        try {
            await agent.patch(`/product/${productId}/stock`, { stock: parseInt(newStock) });
            fetchProducts();
        } catch (ex) {
            const msg = ex.response?.data?.errors?.Stock?.[0] ?? getErrorMessage(ex, {
                404: "Товар не знайдено",
            }, "Помилка оновлення кількості");
            setErrors(prev => ({ ...prev, [productId]: msg }));
        }
    };

    const handleUpdateDiscount = async (productId, priceValue) => {
        if (priceValue === undefined)
            return;

        const isConfirmed = await showConfirm({
            title: 'Оновлення знижки',
            message: priceValue !== null ? 'Ви впевнені, що хочете встановити знижку?' : 'Ви впевнені, що хочете прибрати знижку?',
            confirmText: 'Оновити',
            variant: 'info'
        });
        if (!isConfirmed)
            return;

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
            const msg = ex.response?.data?.errors?.DiscountedPrice?.[0] ?? getErrorMessage(ex, {
                400: "Ціна зі знижкою має бути меншою за звичайну",
                404: "Товар не знайдено",
            }, "Помилка оновлення знижки");
            setErrors(prev => ({ ...prev, [productId]: msg }));
        }
    };

    const handleDeleteProduct = async (id) => {
        const isConfirmed = await showConfirm({
            title: 'Видалення товару',
            message: 'Ви впевнені, що хочете видалити цей товар?',
            confirmText: 'Видалити',
            variant: 'danger'
        });
        if (!isConfirmed)
            return;
        try {
            await agent.delete(`/product/${id}`);
            fetchProducts();
        } catch (ex) {
            await showConfirm({
                type: 'info',
                title: 'Помилка',
                message: getErrorMessage(ex, {
                    404: "Товар не знайдено",
                }, "Помилка при видаленні товару"),
                confirmText: 'Ок',
                variant: 'danger'
            });
        }
    };

    const handleRestoreProduct = async (id) => {
        try {
            await agent.post(`/product/${id}/restore`);
            fetchProducts();
        } catch (ex) {
            await showConfirm({
                type: 'info',
                title: 'Помилка',
                message: getErrorMessage(ex, {
                    404: "Товар не знайдено",
                }, "Помилка при відновленні товару"),
                confirmText: 'Ок',
                variant: 'danger'
            });
        }
    };

    if (loading && productsData.items.length === 0) {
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

    return (
        <div className="space-y-4 md:space-y-6">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                <h1 className="text-2xl md:text-3xl font-black text-slate-900">Управління товарами</h1>

                <div className="flex flex-col xl:flex-row items-stretch xl:items-center gap-3 w-full xl:w-auto">
                    <div className="relative w-full xl:w-72 shrink-0">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search size={18} className="text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Пошук товарів..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-sm"
                        />
                    </div>

                    <Link
                        to="/admin/products/create"
                        className="flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-2.5 sm:py-2 rounded-xl text-sm md:text-base font-bold hover:bg-blue-800 transition-all shadow-sm shrink-0"
                    >
                        <Plus size={20} /> Додати товар
                    </Link>

                    <div className="flex bg-gray-200/50 p-1 rounded-xl shadow-inner overflow-x-auto hide-scrollbar w-full sm:w-auto">
                        {filterButtons.map((t) => (
                            <button
                                key={String(t.id)}
                                onClick={() => { setStatus(t.id); setPage(1); }}
                                className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all whitespace-nowrap ${status === t.id
                                    ? "bg-white text-blue-600 shadow-sm"
                                    : "text-gray-500 hover:text-gray-700"
                                    }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {productsData.items.length === 0 && !loading ? (
                <div className="p-20 text-center flex flex-col items-center gap-3 bg-white rounded-2xl border border-gray-300">
                    <p className="text-gray-400 font-bold">
                        Товарів не знайдено
                    </p>
                </div>
            ) : (
                <div className="flex flex-col gap-3 md:gap-4">
                    {productsData.items.map((product) => (
                        <div key={product.id} className={`border rounded-2xl overflow-hidden transition-all ${product.isDeleted
                            ? "bg-gray-50 border-gray-200 opacity-75"
                            : "bg-white border-gray-200 shadow-sm hover:shadow-md"}`}>
                            <div
                                className="p-3 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 md:gap-4 cursor-pointer hover:bg-slate-50/50"
                                onClick={() => setExpandedProductId(expandedProductId === product.id ? null : product.id)}
                            >
                                <div className="flex items-start sm:items-center gap-3 md:gap-4 flex-1 min-w-0">
                                    <div className="size-14 md:size-16 shrink-0 bg-white rounded-lg md:rounded-xl overflow-hidden border border-gray-100 p-1">
                                        <img
                                            src={product.mainImage || "/placeholder.jpg"}
                                            alt=""
                                            className="w-full h-full object-contain"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = "/placeholder.jpg";
                                            }}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-xs md:text-sm font-bold text-slate-900 line-clamp-2 sm:line-clamp-1 max-w-[350px]">{product.name}</h3>
                                            {product.isDeleted && (
                                                <span className="px-2 py-0.5 bg-gray-200 text-gray-600 text-[9px] font-black uppercase rounded">Видалено</span>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-1.5 md:gap-2 mt-0.5">
                                            <span className={`px-2 md:px-3 py-0.5 rounded-full text-[9px] md:text-xs font-bold uppercase ${product.isInStock ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                                {product.isInStock ? 'В наявності' : 'Немає в наявності'}
                                            </span>
                                            <span className="text-[10px] md:text-xs text-gray-400 font-bold uppercase truncate max-w-[120px] md:max-w-none">
                                                {product.categoryPath[product.categoryPath.length - 1].name}
                                            </span>
                                            {product.createdAt && (
                                                <span className="text-[10px] md:text-xs text-gray-400 font-bold uppercase whitespace-nowrap" title="Дата створення">
                                                    <span className="hidden md:inline">Створено: </span>
                                                    <span className="md:hidden">Створ: </span>
                                                    {new Date(product.createdAt).toLocaleDateString('uk-UA')}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="hidden lg:flex flex-col gap-1 text-center shrink-0 min-w-[80px]">
                                    <span className="text-[10px] md:text-xs text-gray-400 uppercase font-bold tracking-tight">На складі</span>
                                    <span className={`text-xs md:text-sm font-bold ${product.stock === 0 ? 'text-red-500' : 'text-slate-700'}`}>
                                        {product.stock} шт.
                                    </span>
                                </div>

                                <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 md:gap-6 mt-1 sm:mt-0 shrink-0">
                                    <div className="text-left sm:text-right flex flex-col sm:items-end justify-center">
                                        <div className="text-[10px] md:text-xs text-gray-400 uppercase font-bold tracking-tight sm:block hidden">Ціна</div>
                                        <div className="flex flex-row sm:flex-col items-center sm:items-end gap-2 sm:gap-0 leading-tight">
                                            {product.oldPrice && (
                                                <div className="flex items-center gap-1.5">
                                                    <span className="text-gray-400 line-through text-[10px] md:text-[11px] font-medium">{formatPrice(product.oldPrice)} ₴</span>
                                                    <span className="bg-red-500 text-white text-[9px] md:text-[11px] px-1 py-0.5 rounded font-black">
                                                        -{Math.round((1 - product.price / product.oldPrice) * 100)}%
                                                    </span>
                                                </div>
                                            )}
                                            <div className={`font-bold text-base md:text-lg ${product.oldPrice ? "text-red-600" : "text-slate-900"}`}>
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
                                                    ) : <p className="text-xs text-slate-600 leading-relaxed">Характеристики відсутні</p>}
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
                                                                        onKeyDown={(e) => {
                                                                            if (['-', '+', 'e', 'E'].includes(e.key)) {
                                                                                e.preventDefault();
                                                                            }
                                                                        }}
                                                                        className={`w-full p-2 bg-slate-50 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500`}
                                                                    />
                                                                    <button onClick={() => handleUpdateStock(product.id)} title='Зберегти' className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all">
                                                                        <Save size={18} />
                                                                    </button>
                                                                </div>
                                                            </div>

                                                            <div className="space-y-2">
                                                                <label className="text-xs font-bold text-gray-400 uppercase">Встановити знижку</label>
                                                                <div className="flex gap-2 items-center">
                                                                    <input
                                                                        type="number"
                                                                        min={0}
                                                                        step="1"
                                                                        placeholder="Ціна зі знижкою"
                                                                        className={`w-full p-2 bg-slate-50 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500`}
                                                                        value={editDiscountData[product.id]?.price ?? (product.oldPrice ? product.price : "")}
                                                                        onChange={(e) => {
                                                                            const val = e.target.value;
                                                                            const safeVal = val === "" ? "" : Math.abs(parseFloat(val)).toString();
                                                                            setEditDiscountData({ ...editDiscountData, [product.id]: { price: safeVal } });
                                                                        }}
                                                                        onKeyDown={(e) => {
                                                                            if (['-', '+', 'e', 'E'].includes(e.key)) {
                                                                                e.preventDefault();
                                                                            }
                                                                        }}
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
                    ))}
                </div>
            )}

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