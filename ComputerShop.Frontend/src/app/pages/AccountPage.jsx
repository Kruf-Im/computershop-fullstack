import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import agent from "../../api/axios";
import { AuthInput } from "../components/ui/AuthInput";
import { PhoneInput } from "../components/ui/PhoneInput";
import { Save, XCircle, ChevronRight, ChevronLeft } from "lucide-react";
import { formatPrice, formatPhoneNumber, statusFormats, paymentFormats, deliveryFormats, formatTTN } from "../../utils/formatting";

function AccountPage() {
    const { logout } = useAuth();
    const [activeTab, setActiveTab] = useState("profile");
    const [message, setMessage] = useState({ type: "", text: "" });
    const [fieldErrors, setFieldErrors] = useState({});
    const [ordersData, setOrdersData] = useState({ items: [], totalPages: 0, totalCount: 0 });
    const [page, setPage] = useState(1);
    const [expandedOrderId, setExpandedOrderId] = useState(null);

    const [profileData, setProfileData] = useState({
        surname: "",
        name: "",
        patronymic: "",
        email: "",
        phoneNumber: ""
    });

    const [passwordData, setPasswordData] = useState({
        oldPassword: "",
        newPassword: "",
        passwordConfirm: ""
    });

    const fetchOrders = async () => {
        try {
            const response = await agent.get(`/Order?PageNumber=${page}&PageSize=5`);
            setOrdersData(response.data);
        } catch (ex) {
            console.error("Помилка завантаження замовлень", ex);
        }
    };

    useEffect(() => {
        if (activeTab === "orders") {
            fetchOrders();
        }
    }, [activeTab, page]);

    useEffect(() => {
        if (activeTab === "profile") {
            const fetchProfile = async () => {
                try {
                    const response = await agent.get("/profile");
                    setProfileData(response.data);
                } catch (ex) {
                    console.error("Помилка завантаження профілю", ex);
                }
            };
            fetchProfile();
        }
        setMessage({ type: "", text: "" });
        setFieldErrors({});
    }, [activeTab]);

    const handleProfileChange = (e) => {
        const { name, value } = e.target;
        setProfileData(prev => ({ ...prev, [name]: value }));
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
        if (fieldErrors[name]) {
            setFieldErrors(prev => ({ ...prev, [name]: "" }));
        }
    };

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        try {
            await agent.put("/profile", profileData);
            setMessage({ type: "success", text: "Дані успішно оновлено!" });
        } catch (ex) {
            if (ex.response?.data?.errors) {
                const serverErrors = {};
                Object.keys(ex.response.data.errors).forEach(key => {
                    const clientKey = key.charAt(0).toLowerCase() + key.slice(1);
                    serverErrors[clientKey] = ex.response.data.errors[key][0];
                });
                setFieldErrors(serverErrors);
            } else {
                setMessage({ type: "error", text: "Помилка при збереженні: " + ex.response?.data || "Невідома помилка" });
            }
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setMessage({ type: "", text: "" });
        setFieldErrors({});

        if (passwordData.newPassword !== passwordData.passwordConfirm) {
            setFieldErrors({ passwordConfirm: "Паролі не збігаються" });
            return;
        }

        try {
            await agent.put("/profile/password", passwordData);
            setMessage({ type: "success", text: "Пароль успішно змінено!" });
            setPasswordData({ oldPassword: "", newPassword: "", passwordConfirm: "" });
        } catch (ex) {
            const responseData = ex.response?.data;
            if (responseData?.errors) {
                const serverErrors = {};
                Object.keys(responseData.errors).forEach(key => {
                    const clientKey = key.charAt(0).toLowerCase() + key.slice(1);
                    serverErrors[clientKey] = responseData.errors[key][0];
                });
                setFieldErrors(serverErrors);
            } else {
                setMessage({ 
                    type: "error", 
                    text: typeof responseData === 'string' ? responseData : "Не вдалося змінити пароль" 
                });
            }
        }
    };

    const handleCancelOrder = async (orderId) => {
        if (!window.confirm("Ви впевнені, що хочете скасувати замовлення?")) return;

        try {
            await agent.delete(`/Order/${orderId}`);
            alert("Замовлення скасовано");
            await fetchOrders(); 
        } catch (ex) {
            alert(ex.response?.data || "Не вдалося скасувати замовлення");
            console.error("Помилка скасування замовлення", ex);
        }
    };

    const menuItems = [
        { id: "profile", label: "Особисті дані" },
        { id: "security", label: "Безпека" },
        { id: "orders", label: "Мої замовлення" },
        { id: "wishlist", label: "Список бажань", isLink: "/wishlist" },
        { id: "compare", label: "Порівняння товарів", isLink: "/comparison" },
        { id: "cart", label: "Кошик", isLink: "/cart" },
    ];

    return (
        <div className="w-full min-h-screen bg-slate-50">
            <div className="container mx-auto px-6 py-8">
                
                <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                    <Link to="/" className="hover:underline">Головна</Link>
                    <span>&gt;</span>
                    <span className="text-gray-600">Особистий кабінет</span>
                </nav>

                <h1 className="text-4xl font-bold text-slate-950 mb-10 md:mb-12">
                    Особистий кабінет
                </h1>

                <div className="flex gap-12">
                    <div className="w-112 flex flex-col border border-gray-400 rounded-xl overflow-hidden h-fit bg-white">
                        {menuItems.map((item) => {
                            const isActive = activeTab === item.id;
                            const baseStyles = "px-6 py-3 text-[19px] text-center border-b border-gray-300 transition-colors cursor-pointer";
                            const stateStyles = isActive ? "bg-[#f8f8f8] font-bold text-black" : "bg-white text-black hover:bg-gray-50";

                            return item.isLink ? (
                                <Link key={item.id} to={item.isLink} className={`${baseStyles} bg-white text-black hover:bg-gray-50`}>
                                    {item.label}
                                </Link>
                            ) : (
                                <button key={item.id} onClick={() => setActiveTab(item.id)} className={`${baseStyles} ${stateStyles}`}>
                                    {item.label}
                                </button>
                            );
                        })}
                        
                        <button
                            onClick={() => {localStorage.removeItem("history"); window.location.reload();}}
                            className="px-6 py-3 text-[19px] text-center border-b border-gray-300 bg-white text-black hover:bg-gray-50 transition-colors cursor-pointer">
                            Очистити історію переглядів
                        </button>
                        <button
                            onClick={logout}
                            className="px-6 py-3 text-[19px] text-center text-black hover:bg-red-50 transition-colors cursor-pointer">
                            Вихід
                        </button>
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                        

                        {activeTab === "profile" && (
                            <form onSubmit={handleUpdateProfile} className="animate-in fade-in duration-300 flex flex-col gap-6">
                                <div className="grid grid-cols-2 gap-6">
                                    <AuthInput label="Прізвище" name="surname" value={profileData.surname} onChange={handleProfileChange} placeholder="Введіть прізвище" error={fieldErrors.surname} required />
                                    <AuthInput label="Ім'я" name="name" value={profileData.name} onChange={handleProfileChange} placeholder="Введіть ім'я" error={fieldErrors.name} required />
                                    <AuthInput label="По-батькові" name="patronymic" value={profileData.patronymic || ""} onChange={handleProfileChange} placeholder="Введіть по батькові" error={fieldErrors.patronymic} />
                                    <AuthInput label="Email" name="email" placeholder="Введіть електронну пошту" value={profileData.email} disabled />
                                    <div className="col-span-2 max-w-xs">
                                        <PhoneInput label="Телефон" name="phoneNumber" value={profileData.phoneNumber} onChange={handleProfileChange} error={fieldErrors.phoneNumber} required />
                                    </div>
                                </div>
                                {message.text && (
                                    <div className={`mb-6 p-4 rounded-xl text-center font-medium ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {message.text}
                                    </div>
                                )}
                                <div className="flex gap-4">
                                    <button type="submit" className="flex items-center gap-2 px-8 py-3 bg-blue-700 text-white rounded-xl font-bold hover:bg-blue-800 transition-all">
                                        <Save size={20} /> Зберегти зміни
                                    </button>
                                    <button type="button" onClick={() => window.location.reload()} className="flex items-center gap-2 px-8 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-all">
                                        <XCircle size={20} /> Скасувати
                                    </button>
                                </div>
                            </form>
                        )}

                        {activeTab === "security" && (
                            <form onSubmit={handleChangePassword} className="animate-in fade-in duration-300 max-w-md flex flex-col gap-6">
                                <AuthInput 
                                    label="Старий пароль" 
                                    name="oldPassword" 
                                    type="password" 
                                    value={passwordData.oldPassword} 
                                    placeholder="Введіть старий пароль" 
                                    onChange={handlePasswordChange} 
                                    error={fieldErrors.oldPassword}
                                    required 
                                />
                                <AuthInput 
                                    label="Новий пароль" 
                                    name="newPassword" 
                                    type="password" 
                                    value={passwordData.newPassword} 
                                    placeholder="Введіть новий пароль" 
                                    onChange={handlePasswordChange} 
                                    error={fieldErrors.newPassword}
                                    required 
                                />
                                <AuthInput 
                                    label="Підтвердження" 
                                    name="passwordConfirm" 
                                    type="password" 
                                    value={passwordData.passwordConfirm} 
                                    placeholder="Підтвердіть новий пароль" 
                                    onChange={handlePasswordChange} 
                                    error={fieldErrors.passwordConfirm}
                                    required 
                                />
                                
                                {message.text && (
                                    <div className={`p-4 rounded-xl text-center font-medium ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {message.text}
                                    </div>
                                )}

                                <button type="submit" className="flex items-center justify-center gap-2 px-8 py-3 bg-blue-700 text-white rounded-xl font-bold hover:bg-blue-800 transition-all">
                                    <Save size={20} /> Змінити пароль
                                </button>
                            </form>
                        )}

                        {activeTab === "orders" && (
                            <div className="flex flex-col gap-4 animate-in fade-in duration-300">
                                {ordersData.items.length > 0 ? (
                                    <>
                                        {ordersData.items.map((order) => (
                                            <div key={order.orderId} className="border border-gray-200 rounded-xl bg-white overflow-hidden shadow-sm">
                                                <div 
                                                    className="p-4 md:p-6 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-gray-50 transition-colors"
                                                    onClick={() => setExpandedOrderId(expandedOrderId === order.orderId ? null : order.orderId)}
                                                >
                                                    <div className="flex flex-col gap-1">
                                                        <span className="text-sm text-gray-500 font-medium">№ {order.orderId} від {new Date(order.createdAt).toLocaleDateString("uk-UA")}</span>
                                                        <div className="flex items-center gap-2">
                                                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${statusFormats[order.status]?.classes}`}>
                                                                {statusFormats[order.status]?.label || order.status}
                                                            </span>
                                                            <span className="font-bold text-lg">{formatPrice(order.totalPrice)} ₴</span>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center gap-4">
                                                        <div className="hidden md:flex -space-x-3">
                                                            {order.items.slice(0, 3).map((item, idx) => (
                                                                <img key={idx} src={item.imageUrl} alt="" className="size-10 rounded-lg border-2 border-white object-cover shadow-sm" />
                                                            ))}
                                                            {order.items.length > 3 && (
                                                                <div className="size-10 rounded-lg bg-gray-100 border-2 border-white flex items-center justify-center text-xs font-bold text-gray-500">
                                                                    +{order.items.length - 3}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <ChevronRight className={`transition-transform duration-300 ${expandedOrderId === order.orderId ? 'rotate-90' : ''}`} />
                                                    </div>
                                                </div>

                                                {expandedOrderId === order.orderId && (
                                                    <div className="p-6 border-t border-gray-100 bg-[#fcfcfc] animate-in slide-in-from-top-2 duration-300">
                                                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                                            
                                                            <div className="lg:col-span-2 flex flex-col gap-4">
                                                                <h4 className="font-bold text-gray-900 border-b pb-2">Товари у замовленні</h4>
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

                                                            <div className="flex flex-col gap-6 bg-white p-4 rounded-lg border border-gray-100 h-fit">
                                                                <div>
                                                                    <h4 className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">Отримувач</h4>
                                                                    <p className="text-sm font-medium">{order.recepientName}</p>
                                                                    <p className="text-sm text-gray-600">{ formatPhoneNumber(order.recepientPhone)}</p>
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
                                                                    <p className="text-sm text-gray-600 leading-relaxed">{order.deliveryAddress}</p>
                                                                </div>
                                                                <div>
                                                                    <h4 className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">Оплата</h4>
                                                                    <p className="text-sm font-medium">{paymentFormats[order.paymentMethod] || order.paymentMethod}</p>
                                                                </div>
                                                            </div>
                                                            {order.status === 'Packing' && (
                                                                <button 
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        handleCancelOrder(order.orderId);
                                                                    }}
                                                                    className="text-xs bg-red-600 text-white hover:bg-red-700 transition-colors uppercase border border-red-200 px-2 py-1 rounded-lg"
                                                                >
                                                                    Скасувати замовлення
                                                                </button>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}

                                        {ordersData.totalPages > 1 && (
                                            <div className="flex items-center justify-center gap-2 mt-8 pt-6 border-t border-gray-400">
                                                <button 
                                                    disabled={page === 1}
                                                    onClick={() => setPage(page - 1)}
                                                    className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors border border-gray-100 bg-white shadow-sm"
                                                >
                                                    <ChevronLeft size={20} />
                                                </button>
                                                
                                                <div className="flex items-center gap-1">
                                                    <span className="text-sm font-bold bg-blue-50 text-blue-600 px-4 py-2 rounded-lg">
                                                        {page} / {ordersData.totalPages}
                                                    </span>
                                                </div>

                                                <button 
                                                    disabled={page === ordersData.totalPages}
                                                    onClick={() => setPage(page + 1)}
                                                    className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors border border-gray-100 bg-white shadow-sm"
                                                >
                                                    <ChevronRight size={20} />
                                                </button>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-300">
                                        <p className="text-gray-400">У вас ще немає замовлень</p>
                                        <Link to="/" className="text-blue-600 font-bold hover:underline mt-2 inline-block">Перейти до покупок</Link>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AccountPage;