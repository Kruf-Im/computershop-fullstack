import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import agent from "../../api/axios";
import { AuthInput } from "../components/ui/AuthInput";
import { PhoneInput } from "../components/ui/PhoneInput";
import { Save, XCircle, ChevronRight, ChevronLeft, Menu, X } from "lucide-react";
import { formatPrice, formatPhoneNumber, statusFormats, paymentFormats, deliveryFormats, formatTTN } from "../../utils/formatting";
import { useConfirm } from "../context/ModalContext";
import { usePageTitle } from "../hooks/usePageTitle";
import { getErrorMessage } from '../../utils/apiError';

function AccountPage() {
    usePageTitle("Особистий кабінет");

    const { logout } = useAuth();
    const [activeTab, setActiveTab] = useState("profile");
    const [message, setMessage] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({});
    const [ordersData, setOrdersData] = useState({ items: [], totalPages: 0, totalCount: 0 });
    const [page, setPage] = useState(1);
    const [expandedOrderId, setExpandedOrderId] = useState(null);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [ordersError, setOrdersError] = useState(null);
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

    const { showConfirm } = useConfirm();

    const fetchOrders = async () => {
        setOrdersError(null);
        try {
            const response = await agent.get(`/order?PageNumber=${page}&PageSize=5`);
            setOrdersData(response.data);
        } catch (ex) {
            setOrdersError(getErrorMessage(ex, {}, "Не вдалося завантажити замовлення. Спробуйте оновити сторінку."));
            console.error("Помилка завантаження замовлень", ex);
        }
    };

    useEffect(() => {
        if (activeTab === "orders") {
            fetchOrders();
        }
    }, [activeTab, page]);

    useEffect(() => {
        setMessage(null);
        setFieldErrors({});
        if (activeTab === "profile") {
            const fetchProfile = async () => {
                try {
                    const response = await agent.get("/profile");
                    setProfileData(response.data);
                } catch (ex) {
                    setMessage({ type: "error", text: getErrorMessage(ex, {
                        401: "Сесія завершена. Будь ласка, увійдіть знову.",
                        404: "Користувач не знайдений"
                    }, "Помилка при завантаженні даних профілю. Спробуйте ще раз.") 
                    });
                    console.error("Помилка завантаження профілю", ex);
                }
            };
            fetchProfile();
        }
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
        setMessage(null);
        setFieldErrors({});
        try {
            await agent.put("/profile", {...profileData, patronymic: profileData.patronymic?.trim() || null});
            setMessage({ type: "success", text: "Дані успішно оновлено!" });
        } catch (ex) {
            const status = ex.response?.status;
            const data = ex.response?.data;
            if (data?.errors) {
                const serverErrors = {};
                Object.keys(data.errors).forEach(key => {
                    const clientKey = key.charAt(0).toLowerCase() + key.slice(1);
                    serverErrors[clientKey] = data.errors[key][0];
                });
                setFieldErrors(serverErrors);
                return;
            } 
            switch (status) {
                case 401:
                    setMessage({ type: "error", text: "Сесія завершена. Будь ласка, увійдіть знову." });
                    break;
                case 409:
                    setMessage({ type: "error", text: "Ця електронна пошта або номер телефону вже використовується" });
                    break;
                case 404:
                    setMessage({ type: "error", text: "Користувач не знайдений" });
                    break;
                default:
                    setMessage({ type: "error", text: "Помилка при збережені даних. Спробуйте ще раз." });
            }
        }
    };

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setMessage(null);
        setFieldErrors({});

        if (passwordData.newPassword !== passwordData.passwordConfirm) {
            setFieldErrors({ passwordConfirm: "Паролі не збігаються" });
            return;
        }

        if (passwordData.newPassword === passwordData.oldPassword) {
            setFieldErrors({ newPassword: "Новий пароль має відрізнятися від старого" });
            return;
        }

        try {
            await agent.put("/profile/password", passwordData);
            setMessage({ type: "success", text: "Пароль успішно змінено!" });
            setPasswordData({ oldPassword: "", newPassword: "", passwordConfirm: "" });
        } catch (ex) {
            const status = ex.response?.status;
            const data = ex.response?.data;
            if (data?.errors) {
                const serverErrors = {};
                Object.keys(data.errors).forEach(key => {
                    const clientKey = key.charAt(0).toLowerCase() + key.slice(1);
                    serverErrors[clientKey] = data.errors[key][0];
                });
                setFieldErrors(serverErrors);
                return;
            } 
            switch (status) {
                case 401:
                    setMessage({ type: "error", text: "Сесія завершена. Будь ласка, увійдіть знову." });
                    break;
                case 400:
                    setFieldErrors({ oldPassword: "Невірний старий пароль" });
                    break;
                default:
                    setMessage({ type: "error", text: "Помилка при зміні пароля. Спробуйте ще раз." });
            }
        }
    };

    const handleCancelOrder = async (orderId) => {
        const isConfirmed = await showConfirm({
            title: 'Скасування замовлення',
            message: 'Ви впевнені, що хочете скасувати замовлення?',
            confirmText: 'Скасувати',
            cancelText: 'Ні',
            type: 'confirm',
            variant: 'danger'
        });
        if (!isConfirmed) return;

        try {
            await agent.delete(`/order/${orderId}`);
            await showConfirm({
                title: 'Замовлення скасовано',
                message: 'Ваше замовлення було успішно скасовано.',
                confirmText: 'OK',
                variant: 'info',
                type: 'info',
            });
        } catch (ex) {
            let errorMessage = getErrorMessage(ex, {
                404: "Замовлення не знайдено",
                401: "Сесія завершена. Будь ласка, увійдіть знову.",
                409: "Замовлення вже відправлено, тому його неможливо скасувати."
            }, "Сталася помилка при скасуванні замовлення. Спробуйте ще раз.");
            await showConfirm({
                title: 'Помилка',
                message: errorMessage,
                confirmText: 'OK',
                variant: 'danger',
                type: 'info',
            });
            console.error("Помилка скасування замовлення", ex);
        }
        finally {
            await fetchOrders();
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

    const handleTabChange = (id) => {
        setActiveTab(id);
        setIsMobileMenuOpen(false);
    };

    return (
        <div className="w-full min-h-screen bg-slate-50 pb-16">
            <div className="container mx-auto px-4 md:px-6 py-6 md:py-8">
                
                <nav className="flex items-center gap-2 text-xs md:text-sm text-gray-400 mb-4 overflow-x-auto whitespace-nowrap">
                    <Link to="/" className="hover:underline">Головна</Link>
                    <span>&gt;</span>
                    <span className="text-gray-600">Особистий кабінет</span>
                </nav>

                <div className="flex items-center justify-between mb-6 md:mb-12">
                    <h1 className="text-2xl md:text-4xl font-bold text-slate-950">
                        Особистий кабінет
                    </h1>
                    
                    <button 
                        className="md:hidden p-2 bg-white border border-gray-200 rounded-lg shadow-sm"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>

                <div className="flex flex-col md:flex-row gap-6 md:gap-12">
                    <div className={`${isMobileMenuOpen ? 'flex' : 'hidden'} md:flex w-full md:w-80 flex-col border border-gray-300 rounded-xl overflow-hidden h-fit bg-white shrink-0`}>
                        {menuItems.map((item) => {
                            const isActive = activeTab === item.id;
                            const baseStyles = "px-4 md:px-6 py-3 md:py-2 text-base md:text-lg text-left md:text-center border-b border-gray-200 transition-colors cursor-pointer block w-full";
                            const stateStyles = isActive ? "bg-gray-100 font-bold text-black" : "bg-white text-black hover:bg-gray-50";

                            return item.isLink ? (
                                <Link key={item.id} to={item.isLink} className={`${baseStyles} bg-white text-black hover:bg-gray-50`}>
                                    {item.label}
                                </Link>
                            ) : (
                                <button key={item.id} onClick={() => handleTabChange(item.id)} className={`${baseStyles} ${stateStyles}`}>
                                    {item.label}
                                </button>
                            );
                        })}
                        
                        <button
                            onClick={() => {localStorage.removeItem("history"); window.location.reload();}}
                            className="px-4 md:px-6 py-3 md:py-2 text-base md:text-lg text-left md:text-center border-b border-gray-200 bg-white text-black hover:bg-gray-50 transition-colors cursor-pointer">
                            Очистити історію
                        </button>
                        <button
                            onClick={logout}
                            className="px-4 md:px-6 py-3 md:py-2 text-base md:text-lg text-left md:text-center text-red-600 hover:bg-red-50 transition-colors cursor-pointer font-medium">
                            Вихід
                        </button>
                    </div>

                    <div className="flex-1 w-full min-w-0">
                        {activeTab === "profile" && (
                            <form onSubmit={handleUpdateProfile} className="animate-in fade-in duration-300 flex flex-col gap-4 md:gap-6">
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
                                    <AuthInput label="Прізвище" name="surname" value={profileData.surname} onChange={handleProfileChange} placeholder="Введіть прізвище" error={fieldErrors.surname} required />
                                    <AuthInput label="Ім'я" name="name" value={profileData.name} onChange={handleProfileChange} placeholder="Введіть ім'я" error={fieldErrors.name} required />
                                    <AuthInput label="По-батькові" name="patronymic" value={profileData.patronymic || ""} onChange={handleProfileChange} placeholder="Введіть по батькові" error={fieldErrors.patronymic} />
                                    <AuthInput label="Email" name="email" placeholder="Введіть електронну пошту" value={profileData.email} disabled />
                                    <div className="col-span-1 lg:col-span-2 lg:max-w-xs">
                                        <PhoneInput label="Телефон" name="phoneNumber" value={profileData.phoneNumber} onChange={handleProfileChange} error={fieldErrors.phoneNumber} required />
                                    </div>
                                </div>

                                {message?.text && (
                                    <div className={`p-4 rounded-xl text-center text-sm md:text-base font-medium ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {message.text}
                                    </div>
                                )}

                                <div className="flex flex-col sm:flex-row gap-3 md:gap-4 mt-2">
                                    <button type="submit" className="flex justify-center items-center gap-2 px-6 md:px-8 py-3 bg-blue-700 text-white rounded-xl font-bold hover:bg-blue-800 transition-all w-full sm:w-auto">
                                        <Save size={20} /> Зберегти зміни
                                    </button>
                                    <button type="button" onClick={() => window.location.reload()} className="flex justify-center items-center gap-2 px-6 md:px-8 py-3 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-all w-full sm:w-auto">
                                        <XCircle size={20} /> Скасувати
                                    </button>
                                </div>
                            </form>
                        )}

                        {activeTab === "security" && (
                            <form onSubmit={handleChangePassword} className="animate-in fade-in duration-300 w-full md:max-w-md flex flex-col gap-4 md:gap-6">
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
                                    label="Підтвердження паролю" 
                                    name="passwordConfirm" 
                                    type="password" 
                                    value={passwordData.passwordConfirm} 
                                    placeholder="Підтвердіть новий пароль" 
                                    onChange={handlePasswordChange} 
                                    error={fieldErrors.passwordConfirm}
                                    required 
                                />

                                {message?.text && (
                                    <div className={`p-4 rounded-xl text-center text-sm md:text-base font-medium ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {message.text}
                                    </div>
                                )}

                                <button type="submit" className="flex items-center justify-center gap-2 px-6 md:px-8 py-3 bg-blue-700 text-white rounded-xl font-bold hover:bg-blue-800 transition-all w-full sm:w-auto mt-2">
                                    <Save size={20} /> Змінити пароль
                                </button>
                            </form>
                        )}

                        {activeTab === "orders" && (
                            <div className="flex flex-col gap-4 animate-in fade-in duration-300 w-full">
                                {ordersError && <p className="text-red-600">{ordersError}</p>}
                                {ordersData.items.length > 0 ? (
                                    <>
                                        {ordersData.items.map((order) => (
                                            <div key={order.orderId} className="border border-gray-200 rounded-xl bg-white overflow-hidden shadow-sm">
                                                <div 
                                                    className="p-3 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 md:gap-4 cursor-pointer hover:bg-gray-50 transition-colors"
                                                    onClick={() => setExpandedOrderId(expandedOrderId === order.orderId ? null : order.orderId)}
                                                >
                                                    <div className="flex flex-col gap-1">
                                                        <span className="text-xs md:text-sm text-gray-500 font-medium">№ {order.orderId} від {new Date(order.createdAt + (order.createdAt.endsWith('Z') ? '' : 'Z')).toLocaleString("uk-UA")}</span>
                                                        <div className="flex flex-wrap items-center gap-2 mt-1 md:mt-0">
                                                            <span className={`px-2 md:px-3 py-0.5 md:py-1 rounded-full text-[10px] md:text-xs font-bold uppercase ${statusFormats[order.status]?.classes}`}>
                                                                {statusFormats[order.status]?.label || order.status}
                                                            </span>
                                                            <span className="font-bold text-base md:text-lg ml-auto sm:ml-0">{formatPrice(order.totalPrice)} ₴</span>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 mt-2 sm:mt-0">
                                                        <div className="flex -space-x-2 md:-space-x-3">
                                                            {order.items.slice(0, 3).map((item, idx) => (
                                                                <img key={idx} src={item.imageUrl} alt="" className="size-8 md:size-10 rounded-lg border-2 border-white object-cover shadow-sm bg-white" />
                                                            ))}
                                                            {order.items.length > 3 && (
                                                                <div className="size-8 md:size-10 rounded-lg bg-gray-100 border-2 border-white flex items-center justify-center text-[10px] md:text-xs font-bold text-gray-500 shadow-sm relative z-10">
                                                                    +{order.items.length - 3}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <ChevronRight className={`transition-transform duration-300 text-gray-400 ${expandedOrderId === order.orderId ? 'rotate-90' : ''}`} />
                                                    </div>
                                                </div>

                                                {expandedOrderId === order.orderId && (
                                                    <div className="p-4 md:p-6 border-t border-gray-100 bg-[#fcfcfc] animate-in slide-in-from-top-2 duration-300">
                                                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
                                                            
                                                            <div className="lg:col-span-2 flex flex-col gap-3 md:gap-4">
                                                                <h4 className="font-bold text-gray-900 border-b pb-2 text-sm md:text-base">Товари у замовленні</h4>
                                                                {order.items.map((item) => (
                                                                    <Link to={`/product/${item.id}`} key={item.id} className="flex flex-col sm:flex-row gap-3 sm:gap-4 sm:items-center bg-white p-3 rounded-lg border border-gray-100 hover:border-gray-200 transition-colors">
                                                                        <div className="flex items-center gap-3 flex-1 min-w-0">
                                                                            <div className="size-14 md:size-16 shrink-0 p-1 border border-gray-100 rounded-md">
                                                                                <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain" />
                                                                            </div>
                                                                            <div className="flex-1 min-w-0">
                                                                                <p className="text-xs md:text-sm font-medium line-clamp-2 leading-tight mb-1 hover:text-blue-600 transition-colors">{item.name}</p>
                                                                                <p className="text-[10px] md:text-xs text-gray-400 font-medium">{item.quantity} шт. × {formatPrice(item.price)} ₴</p>
                                                                            </div>
                                                                        </div>
                                                                        <div className="font-bold text-sm md:text-base whitespace-nowrap self-end sm:self-auto ml-17 sm:ml-0">
                                                                            {formatPrice(item.price * item.quantity)} ₴
                                                                        </div>
                                                                    </Link>
                                                                ))}
                                                            </div>

                                                            <div className="flex flex-col gap-4 md:gap-6 bg-white p-4 rounded-lg border border-gray-100 h-fit">
                                                                <div>
                                                                    <h4 className="text-[10px] md:text-xs uppercase tracking-wider text-gray-400 font-bold mb-1.5 md:mb-2">Отримувач</h4>
                                                                    <p className="text-sm font-medium">{order.recepientName}</p>
                                                                    <p className="text-xs md:text-sm text-gray-600">{formatPhoneNumber(order.recepientPhone)}</p>
                                                                </div>
                                                                {order.trackingNumber && (
                                                                    <div>
                                                                        <h4 className="text-[10px] md:text-xs uppercase tracking-wider text-gray-400 font-bold mb-1.5 md:mb-2">ТТН</h4>
                                                                        <p className="text-sm font-medium break-all">{formatTTN(order.trackingNumber)}</p>
                                                                    </div>
                                                                )}
                                                                <div>
                                                                    <h4 className="text-[10px] md:text-xs uppercase tracking-wider text-gray-400 font-bold mb-1.5 md:mb-2">Доставка</h4>
                                                                    <p className="text-sm font-medium">{deliveryFormats[order.deliveryMethod] || order.deliveryMethod}</p>
                                                                    <p className="text-xs md:text-sm text-gray-600 leading-relaxed mt-0.5">{order.deliveryAddress}</p>
                                                                </div>
                                                                <div>
                                                                    <h4 className="text-[10px] md:text-xs uppercase tracking-wider text-gray-400 font-bold mb-1.5 md:mb-2">Оплата</h4>
                                                                    <p className="text-sm font-medium">{paymentFormats[order.paymentMethod] || order.paymentMethod}</p>
                                                                </div>
                                                                
                                                                {order.status === 'Packing' && (
                                                                    <button 
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            handleCancelOrder(order.orderId);
                                                                        }}
                                                                        className="mt-2 w-full text-xs bg-red-600 text-white hover:bg-red-700 transition-colors uppercase font-bold border border-red-200 px-3 py-2.5 rounded-lg active:scale-95"
                                                                    >
                                                                        Скасувати замовлення
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))}

                                        {ordersData.totalPages > 1 && (
                                            <div className="flex items-center justify-center gap-2 mt-6 md:mt-8 pt-4 md:pt-6 border-t border-gray-300">
                                                <button 
                                                    disabled={page === 1}
                                                    onClick={() => setPage(page - 1)}
                                                    className="p-2 md:p-2.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors border border-gray-200 bg-white shadow-sm"
                                                >
                                                    <ChevronLeft size={18} className="md:w-5 md:h-5" />
                                                </button>
                                                
                                                <div className="flex items-center gap-1">
                                                    <span className="text-xs md:text-sm font-bold bg-blue-50 text-blue-600 px-3 md:px-4 py-1.5 md:py-2 rounded-lg border border-blue-100">
                                                        {page} / {ordersData.totalPages}
                                                    </span>
                                                </div>

                                                <button 
                                                    disabled={page === ordersData.totalPages}
                                                    onClick={() => setPage(page + 1)}
                                                    className="p-2 md:p-2.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-colors border border-gray-200 bg-white shadow-sm"
                                                >
                                                    <ChevronRight size={18} className="md:w-5 md:h-5" />
                                                </button>
                                            </div>
                                        )}
                                    </>
                                ) : (
                                    <div className="text-center py-16 md:py-20 bg-white rounded-xl border border-dashed border-gray-300 px-4">
                                        <p className="text-gray-400 mb-2">У вас ще немає замовлень</p>
                                        <Link to="/" className="text-blue-600 font-bold hover:underline inline-block text-sm md:text-base">
                                            Перейти до покупок
                                        </Link>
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