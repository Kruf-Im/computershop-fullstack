import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import agent from '../../../api/axios';
import { formatPrice, formatPhoneNumber, statusFormats, paymentFormats, deliveryFormats, formatTTN } from '../../../utils/formatting';
import { ChevronRight, ChevronLeft, Undo2 } from 'lucide-react';
import { usePageTitle } from '../../hooks/usePageTitle';
import { getErrorMessage } from '../../../utils/apiError';

export default function OrdersAdminPage() {
    usePageTitle("Адмін - Замовлення");
    const [ordersData, setOrdersData] = useState({ items: [], totalPages: 0, totalCount: 0 });
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState(null);
    const [sortOrder, setSortOrder] = useState("desc");
    const [expandedOrderId, setExpandedOrderId] = useState(null);
    const [errors, setErrors] = useState({});

    const [ttnInputs, setTtnInputs] = useState({});

    const statusMap = {
        'Packing': 0,
        'Shipping': 1,
        'Delivered': 2,
        'Completed': 3,
        'Cancelled': 4
    };

    const fetchOrders = useCallback(async () => {
        setLoading(true);
        try {
            let url = `/Order/admin?PageNumber=${page}&PageSize=10&SortOrder=${sortOrder}`;
            if (status) url += `&Status=${status}`;
            const response = await agent.get(url);
            setOrdersData(response.data);
        } catch (ex) {
            console.error("Помилка завантаження замовлень:", ex);
        } finally {
            setLoading(false);
        }
    }, [page, status, sortOrder]);

    useEffect(() => { fetchOrders(); }, [fetchOrders]);

    const handleUpdateStatus = async (orderId, newStatus) => {
        setErrors(prev => ({ ...prev, [orderId]: null }));

        const currentOrder = ordersData.items.find(o => o.orderId === orderId);
        const ttnFromState = ttnInputs[orderId];
        const ttn = ttnFromState !== undefined ? ttnFromState : (currentOrder?.trackingNumber || "");

        if (newStatus === 'Shipping' || newStatus === 'Delivered' || newStatus === 'Completed') {
            if (!ttn) {
                setErrors(prev => ({ ...prev, [orderId]: "Будь ласка, введіть ТТН для зміни статусу" }));
                return;
            }
        }

        try {
            await agent.patch(`/Order/admin/${orderId}/status`, {
                status: statusMap[newStatus],
                trackingNumber: ttn || null
            });

            const newTtnInputs = { ...ttnInputs };
            delete newTtnInputs[orderId];
            setTtnInputs(newTtnInputs);

            fetchOrders();
        } catch (ex) {
            const errorData = ex.response?.data;
            const msg = errorData?.errors?.TrackingNumber?.[0] ?? getErrorMessage(ex, {
                409: "Введіть унікальний номер ТТН для цього статусу",
                404: "Замовлення не знайдено",
            }, "Помилка оновлення статусу");
            setErrors(prev => ({ ...prev, [orderId]: msg }));
        }
    };

    const filterButtons = [
        { id: null, label: "Всі" },
        { id: 'Packing', label: statusFormats["Packing"].label },
        { id: 'Shipping', label: statusFormats["Shipping"].label },
        { id: 'Delivered', label: statusFormats["Delivered"].label },
        { id: 'Completed', label: statusFormats["Completed"].label },
        { id: 'Cancelled', label: statusFormats["Cancelled"].label },
    ];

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

    return (
        <div className="space-y-4 md:space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h1 className="text-2xl md:text-3xl font-black text-slate-900">Управління замовленнями</h1>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                    <div className="bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm">
                        <select
                            value={sortOrder}
                            onChange={(e) => { setSortOrder(e.target.value); setPage(1); }}
                            className="text-sm font-bold outline-none cursor-pointer"
                        >
                            <option value="desc">Спочатку нові</option>
                            <option value="asc">Спочатку старі</option>
                        </select>
                    </div>
                    <div className="flex bg-gray-200/50 p-1 rounded-xl shadow-inner overflow-x-auto">
                        {filterButtons.map((t) => (
                            <button
                                key={String(t.id)}
                                onClick={() => { setStatus(t.id); setPage(1); }}
                                className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all whitespace-nowrap ${status === t.id ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
                                    }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-4">
                {ordersData.items.length <= 0 ? (
                    <div className="p-20 text-center flex flex-col items-center gap-3 bg-white rounded-2xl border border-gray-300">
                        <p className="text-gray-400 font-bold">Замовлень не знайдено</p>
                    </div>
                ) : (
                    ordersData.items.map((order) => (
                        <div key={order.orderId} className="border border-gray-200 rounded-2xl bg-white overflow-hidden shadow-sm hover:shadow-md transition-all">
                            <div
                                className="p-4 md:p-6 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-slate-50/50"
                                onClick={() => setExpandedOrderId(expandedOrderId === order.orderId ? null : order.orderId)}
                            >
                                <div className="flex flex-col gap-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-bold text-slate-900">№ {order.orderId}</span>
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${statusFormats[order.status]?.classes}`}>
                                            {statusFormats[order.status]?.label || order.status}
                                        </span>
                                    </div>
                                    <div className="text-xs text-gray-400 font-medium">
                                        {"Від " + new Date(order.createdAt + (order.createdAt.endsWith('Z') ? '' : 'Z')).toLocaleString("uk-UA")}
                                    </div>
                                </div>

                                <div className="hidden lg:flex flex-col gap-1">
                                    <span className="text-xs text-gray-400 uppercase font-bold tracking-tight">Отримувач</span>
                                    <span className="text-sm font-bold text-slate-700">{order.recepientName}</span>
                                </div>

                                <div className="hidden md:flex flex-col gap-1">
                                    <span className="text-xs text-gray-400 uppercase font-bold tracking-tight">Доставка</span>
                                    <span className="text-xs font-medium text-slate-600 truncate max-w-[200px]">
                                        {deliveryFormats[order.deliveryMethod]}
                                    </span>
                                </div>

                                <div className="flex items-center gap-6">
                                    <div className="text-right">
                                        <div className="text-xs text-gray-400 uppercase font-bold">Сума</div>
                                        <div className="font-bold text-lg">{formatPrice(order.totalPrice)} ₴</div>
                                    </div>
                                    <ChevronRight className={`text-gray-300 transition-transform duration-100 ${expandedOrderId === order.orderId ? 'rotate-90' : ''}`} />
                                </div>
                            </div>

                            {expandedOrderId === order.orderId && (
                                <div className="p-6 border-t border-gray-100 bg-slate-50/30 animate-in slide-in-from-top-2">
                                    <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                                        <div className="xl:col-span-2 space-y-4">
                                            <h4 className="font-bold text-gray-900 border-b pb-2">Товари у замовленні</h4>
                                            <div className="space-y-2">
                                                {order.items.map((item) => (
                                                    <Link to={`/product/${item.id}`} key={item.id} className="flex gap-4 items-center bg-white p-3 rounded-lg border border-gray-100">
                                                        <img src={item.imageUrl} alt={item.name} className="size-16 object-contain rounded" />
                                                        <div className="flex-1">
                                                            <p className="text-sm font-medium line-clamp-2">{item.name}</p>
                                                            <p className="text-xs text-gray-400">{item.quantity} шт. × {formatPrice(item.price)} ₴</p>
                                                        </div>
                                                        <div className="font-bold whitespace-nowrap">{formatPrice(item.price * item.quantity)} ₴</div>
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                                                <h4 className="font-bold text-gray-900 border-b pb-2">Керування</h4>

                                                {order.status !== 'Cancelled' && (
                                                    <div className="space-y-3">
                                                        <label className="text-xs font-bold text-gray-400 uppercase">Статус замовлення</label>
                                                        <div className="grid grid-cols-2 gap-2">
                                                            {['Packing', 'Shipping', 'Delivered', 'Completed', 'Cancelled'].map(s => (
                                                                <button
                                                                    key={s}
                                                                    onClick={() => handleUpdateStatus(order.orderId, s)}
                                                                    disabled={order.status === s}
                                                                    className={`py-2 text-[10px] font-black uppercase rounded-lg border transition-all ${order.status === s
                                                                        ? "bg-slate-100 text-slate-400 border-gray-200 cursor-not-allowed"
                                                                        : "bg-white text-slate-700 border-gray-200 hover:border-blue-500 hover:text-blue-600"
                                                                        }`}
                                                                >
                                                                    {statusFormats[s].label}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>)}
                                                {order.status === 'Cancelled' && (
                                                    <div className="space-y-3">
                                                        <label className="text-xs font-bold text-gray-400 uppercase">Замовлення скасовано</label>
                                                        <button
                                                            onClick={() => handleUpdateStatus(order.orderId, 'Packing')}
                                                            className="w-full py-2.5 text-[11px] font-black uppercase rounded-lg border bg-white text-slate-700 border-gray-200 hover:border-blue-500 hover:text-blue-600 flex items-center justify-center gap-2"
                                                        >
                                                            Відновити
                                                        </button>
                                                    </div>
                                                )}

                                                {order.status === 'Packing' && (<div className="pt-4 border-t border-dashed border-gray-100">
                                                    <label className="text-xs font-bold text-gray-400 uppercase">Номер ТТН</label>
                                                    <div className="flex gap-2">
                                                        <input
                                                            type="text"
                                                            readOnly={order.trackingNumber && (order.status === 'Completed' || order.status === 'Cancelled')}
                                                            placeholder="00 0000 0000 0000"
                                                            value={formatTTN(ttnInputs[order.orderId] !== undefined ? ttnInputs[order.orderId] : (order.trackingNumber || ""))}
                                                            onChange={(e) => {
                                                                const rawValue = e.target.value.replace(/\D/g, "").substring(0, 14);
                                                                setTtnInputs({ ...ttnInputs, [order.orderId]: rawValue });
                                                            }}
                                                            className="flex-1 p-2 bg-slate-50 border border-gray-200 rounded-lg text-sm font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                                                        />
                                                    </div>
                                                </div>)}
                                                {errors[order.orderId] && (
                                                    <div className="mt-4 p-3 bg-red-50 border border-red-100 rounded-xl flex items-start gap-2 text-red-600 animate-in fade-in slide-in-from-top-1">
                                                        <span className="text-xs font-bold">{errors[order.orderId]}</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                                                <div>
                                                    <h4 className="font-bold text-gray-900 border-b pb-2">Дані доставки</h4>
                                                    <h4 className="text-xs uppercase tracking-wider text-gray-400 font-bold mt-2 mb-2">Отримувач</h4>
                                                    <p className="text-sm font-medium">{order.recepientName}</p>
                                                    <p className="text-sm ">{formatPhoneNumber(order.recepientPhone)}</p>
                                                </div>
                                                {order.trackingNumber && (
                                                    <div>
                                                        <h4 className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">ТТН</h4>
                                                        <p className="text-sm font-medium">{formatTTN(order.trackingNumber)}</p>
                                                    </div>
                                                )}
                                                <div>
                                                    <h4 className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">Доставка</h4>
                                                    <p className="text-sm font-medium">{deliveryFormats[order.deliveryMethod] || order.deliveryMethod}</p>
                                                    <p className="text-sm  leading-relaxed">{order.deliveryAddress}</p>
                                                </div>
                                                <div>
                                                    <h4 className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">Оплата</h4>
                                                    <p className="text-sm font-medium">{paymentFormats[order.paymentMethod] || order.paymentMethod}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            {ordersData.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8 pt-6">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage(page - 1)}
                        className="p-2 rounded-xl bg-white border border-gray-200 shadow-sm disabled:opacity-30 transition-colors hover:bg-gray-50"
                    >
                        <ChevronLeft size={20} />
                    </button>
                    <span className="bg-blue-50 text-blue-600 px-4 py-2 rounded-xl text-sm font-black border border-blue-100">
                        {page} / {ordersData.totalPages}
                    </span>
                    <button
                        disabled={page === ordersData.totalPages}
                        onClick={() => setPage(page + 1)}
                        className="p-2 rounded-xl bg-white border border-gray-200 shadow-sm disabled:opacity-30 transition-colors hover:bg-gray-50"
                    >
                        <ChevronRight size={20} />
                    </button>
                </div>
            )}
        </div>
    );
}