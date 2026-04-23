import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import agent from '../../../api/axios';
import { formatPrice, formatPhoneNumber, statusFormats, paymentFormats, deliveryFormats, formatTTN } from '../../../utils/formatting';
import { ChevronRight, Undo2} from 'lucide-react';

export default function OrdersAdminPage() {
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
            const msg = errorData?.errors?.TrackingNumber?.[0] || errorData || "Помилка оновлення";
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

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h1 className="text-3xl font-black text-slate-900">Управління замовленнями</h1>
                <div className="flex flex-wrap items-center gap-3">
                    <div className="bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm">
                        <select 
                            value={sortOrder} 
                            onChange={(e) => {setSortOrder(e.target.value); setPage(1);}}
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
                ) : ordersData.items.length > 0 ? (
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
                                        {"Від " + new Date(order.createdAt).toLocaleString("uk-UA")}
                                    </div>
                                </div>

                                <div className="hidden lg:flex flex-col gap-1">
                                    <span className="text-xs text-gray-400 uppercase font-bold tracking-tight">Отримувач</span>
                                    <span className="text-sm font-bold text-slate-700">{order.recepientName}</span>
                                </div>

                                <div className="hidden md:flex flex-col gap-1">
                                    <span className="text-xs text-gray-400 uppercase font-bold tracking-tight">Доставка / Оплата</span>
                                    <span className="text-xs font-medium text-slate-600 truncate max-w-[200px]">
                                        {deliveryFormats[order.deliveryMethod]} • {paymentFormats[order.paymentMethod]}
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
                                                                className={`py-2 text-[10px] font-black uppercase rounded-lg border transition-all ${
                                                                    order.status === s 
                                                                    ? "bg-slate-100 text-slate-400 border-gray-200 cursor-not-allowed"
                                                                    : "bg-white text-slate-700 border-gray-200 hover:border-blue-500 hover:text-blue-600 shadow-sm"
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
                                                            className="w-full py-2.5 text-[11px] font-black uppercase rounded-lg border border-blue-200 bg-blue-50 text-blue-600 hover:bg-blue-100 transition-all flex items-center justify-center gap-2 shadow-sm"
                                                        >
                                                            <Undo2 size={16} />
                                                            Відновити замовлення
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

                                            {/* Details Info */}
                                            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                                                <div>
                                                    <h4 className="font-bold text-gray-900 border-b pb-2">Дані доставки</h4>
                                                                    <h4 className="text-xs uppercase tracking-wider text-gray-400 font-bold mt-2 mb-2">Отримувач</h4>
                                                                    <p className="text-sm font-medium">{order.recepientName}</p>
                                                                    <p className="text-sm ">{ formatPhoneNumber(order.recepientPhone)}</p>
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
                ) : (
                    <div className="p-20 text-center flex flex-col items-center gap-3">
                        <Package size={48} className="text-gray-200" />
                        <p className="text-gray-400 font-bold">Замовлень не знайдено</p>
                    </div>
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