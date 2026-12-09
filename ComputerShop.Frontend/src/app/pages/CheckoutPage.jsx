import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AsyncSelect from 'react-select/async';
import Select from 'react-select';
import agent from "../../api/axios";
import { useAuth } from "../context/AuthContext";
import { formatPrice } from '../../utils/formatting';
import { PhoneInput } from "../components/ui/PhoneInput";
import { useConfirm } from '../context/ModalContext';
import { usePageTitle } from '../hooks/usePageTitle';


function CheckoutPage() {
    usePageTitle("Оформлення замовлення");

    const navigate = useNavigate();
    const { user } = useAuth();
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const { showConfirm } = useConfirm();

    const settlementTypes = {
        "місто": "м.",
        "село": "с.",
        "селище міського типу": "смт.",
        "селище": "сел.",
        "станиця": "ст."
    };
    
    const [formData, setFormData] = useState({
        name: "",
        surname: "",
        patronymic: "",
        phone: "",
        deliveryMethod: 0,
        paymentMethod: 0,
        cityRef: "",
        cityName: "",
        warehouseRef: "",
        warehouseName: "",
        streetRef: "",
        streetName: "",
        house: ""
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [profileRes, cartRes] = await Promise.all([
                    agent.get("/profile"),
                    agent.get("/cart")
                ]);
                
                setCart(cartRes.data);
                setFormData(prev => ({
                    ...prev,
                    name: profileRes.data.name || "",
                    surname: profileRes.data.surname || "",
                    patronymic: profileRes.data.patronymic || "",
                    phone: profileRes.data.phoneNumber || ""
                }));
            } catch (ex) {
                console.error("Помилка завантаження даних", ex);
            }
        };
        fetchData();
    }, []);

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        
        const capitalizedField = field.charAt(0).toUpperCase() + field.slice(1);
        if (errors[field] || errors[capitalizedField]) {
            setErrors(prev => ({ ...prev, [field]: null, [capitalizedField]: null }));
        }
    };

    const handleCityChange = (opt) => {
        setFormData(prev => ({
            ...prev,
            cityRef: opt?.value || "",
            cityName: opt?.label || "",
            warehouseRef: "",
            warehouseName: "",
            streetRef: "",
            streetName: "",
            house: ""
        }));

        setErrors(prev => {
            const newErrors = { ...prev };
            const fieldsToClear = ['cityRef', 'cityName', 'warehouseRef', 'warehouseName', 'streetRef', 'streetName', 'house'];
            
            fieldsToClear.forEach(field => {
                delete newErrors[field];
                delete newErrors[field.charAt(0).toUpperCase() + field.slice(1)];
            });
            
            return newErrors;
        });
    };

    const loadCities = async (inputValue) => {
        if (inputValue.length < 2) 
            return [];
        
        try {
            const res = await agent.get(`/NovaPoshta/cities?search=${inputValue}`);
            
            return res.data.data.map(c => {
                const typePrefix = settlementTypes[c.SettlementTypeDescription] || "";
                return {
                    label: `${typePrefix} ${c.Description}, ${c.AreaDescription} обл.`,
                    value: c.Ref
                }
            });
        } catch (ex) {
            console.error("Помилка API:", ex);
            return [];
        }
    };

    const loadStreets = async (inputValue) => {
        if (inputValue.length < 2 || !formData.cityRef) 
            return [];
        try {
            const res = await agent.get(`/NovaPoshta/streets?cityRef=${formData.cityRef}&search=${inputValue}`);
            return res.data.data.map(s => ({
                label: `${s.StreetsType} ${s.Description}`,
                value: s.Ref
            }));
        } catch (err) {
            console.error("Помилка завантаження вулиць:", err);
            return [];
        }
    };
    const loadWarehouses = async (inputValue) => {
        if (!formData.cityRef) return [];
        try {
            const res = await agent.get(`/NovaPoshta/warehouses?cityRef=${formData.cityRef}&search=${inputValue}`);
            return res.data.data.map(w => ({
                label: w.Description,
                value: w.Ref
            }));
        } catch (err) {
            console.error("Помилка завантаження відділень:", err);
            return [];
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({}); 
        
        const dataToSend = {
            ...formData,
            patronymic: formData.patronymic?.trim() || null 
        };
        
        try {
            await agent.post("/order", dataToSend);
            localStorage.setItem("cartCount", "0");
            window.dispatchEvent(new Event("storage_updated"));
            navigate("/");
        } catch (ex) {
            const errorData = ex.response?.data;
            const status = ex.response?.status;

            if (errorData?.errors) {
                setErrors(errorData.errors);
                return;
            }
            const showError = (message) => showConfirm({
                title: 'Помилка',
                message,
                confirmText: 'OK',
                type: 'info',
                variant: 'danger'
            });
            switch (status) {
                case 400:
                    await showError('Ваш кошик порожній.');
                    navigate("/cart");
                    break;
                case 409:
                    await showError('Деяких товарів недостатньо на складі. Кошик оновлено. Перевірте його перед повторною спробою оформлення замовлення.');
                    window.dispatchEvent(new Event("storage_updated"));
                    navigate("/cart");
                    break;
                case 401:
                    await showError('Сесія завершена. Будь ласка, увійдіть знову.');
                    navigate("/account/authorization");
                    break;
                default:
                    await showError('Помилка при створенні замовлення. Спробуйте ще раз пізніше.');
            }

        } finally {
            setLoading(false);
        }
    };

    const getSelectStyles = (hasError) => ({
        control: (base, state) => ({
            ...base,
            padding: '2px',
            borderRadius: '0.75rem',
            borderColor: hasError ? '#f87171' : (state.isFocused ? '#3b82f6' : '#e2e8f0'),
            backgroundColor: 'white',
            boxShadow: hasError && state.isFocused ? '0 0 0 2px rgba(239, 68, 68, 0.2)' : (state.isFocused ? '0 0 0 2px rgba(59, 130, 246, 0.2)' : 'none'),
            '&:hover': {
                borderColor: hasError ? '#f87171' : '#cbd5e1'
            }
        }),
        menu: (base) => ({
            ...base,
            zIndex: 9999,
        }),
        option: (base, state) => ({
            ...base,
            backgroundColor: state.isFocused ? '#eff6ff' : 'white',
            color: '#0f172a',
            cursor: 'pointer',
        }),
        singleValue: (base) => ({
            ...base,
            color: '#0f172a',
        }),
        input: (base) => ({
            ...base,
            color: '#0f172a',
        })
    });

    const getErrorText = (fieldName) => {
        const capitalized = fieldName.charAt(0).toUpperCase() + fieldName.slice(1);
        const errArray = errors[fieldName] || errors[capitalized];
        return errArray ? errArray[0] : null;
    };

    if (!cart) 
        return null;

    return (
        <div className="w-full min-h-screen bg-slate-50 py-12">
            <form onSubmit={handleSubmit} className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 flex flex-col gap-8">
                    <section className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <h2 className="text-2xl font-bold">Отримувач</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="flex flex-col">
                                <input 
                                    className={`p-3 border rounded-xl outline-none transition-colors ${getErrorText('surname') ? 'border-red-400 focus:ring-2 focus:ring-red-500/20' : 'border-gray-200 focus:ring-2 focus:ring-blue-500'}`} 
                                    placeholder="Прізвище" 
                                    value={formData.surname}
                                    onChange={e => handleInputChange('surname', e.target.value)}
                                    required 
                                />
                                {getErrorText('surname') && <p className="text-red-500 text-xs font-bold mt-1.5 ml-1">{getErrorText('surname')}</p>}
                            </div>

                            <div className="flex flex-col">
                                <input 
                                    className={`p-3 border rounded-xl outline-none transition-colors ${getErrorText('name') ? 'border-red-400 focus:ring-2 focus:ring-red-500/20' : 'border-gray-200 focus:ring-2 focus:ring-blue-500'}`} 
                                    placeholder="Ім'я" 
                                    value={formData.name}
                                    onChange={e => handleInputChange('name', e.target.value)}
                                    required 
                                />
                                {getErrorText('name') && <p className="text-red-500 text-xs font-bold mt-1.5 ml-1">{getErrorText('name')}</p>}
                            </div>

                            <div className="flex flex-col">
                                <input 
                                    className={`p-3 border rounded-xl outline-none transition-colors ${getErrorText('patronymic') ? 'border-red-400 focus:ring-2 focus:ring-red-500/20' : 'border-gray-200 focus:ring-2 focus:ring-blue-500'}`} 
                                    placeholder="По-батькові" 
                                    value={formData.patronymic}
                                    onChange={e => handleInputChange('patronymic', e.target.value)}
                                />
                                {getErrorText('patronymic') && <p className="text-red-500 text-xs font-bold mt-1.5 ml-1">{getErrorText('patronymic')}</p>}
                            </div>

                            <div className="flex flex-col justify-start">
                                <PhoneInput 
                                    name="phone"
                                    value={formData.phone}
                                    onChange={e => handleInputChange('phone', e.target.value)}
                                    error={getErrorText('phone')}
                                    required 
                                />
                            </div>
                        </div>
                    </section>

                    <section className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <h2 className="text-2xl font-bold">Доставка</h2>
                        </div>
                        
                        <div className="flex flex-col gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-2">Місто</label>
                                <AsyncSelect
                                    autoComplete="one-time-code"
                                    loadOptions={loadCities}
                                    defaultOptions
                                    placeholder="Оберіть місто..."
                                    loadingMessage={() => "Пошук..."}
                                    noOptionsMessage={() => "Місто не знайдено"}
                                    styles={getSelectStyles(!!getErrorText('cityRef') || !!getErrorText('cityName'))}
                                    onChange={handleCityChange}
                                />
                                {(getErrorText('cityRef') || getErrorText('cityName')) && (
                                    <p className="text-red-500 text-xs font-bold mt-1.5 ml-1">
                                        {getErrorText('cityRef') || getErrorText('cityName')}
                                    </p>
                                )}
                            </div>

                            {formData.cityRef && (
                                <div className="grid grid-cols-2 gap-4 animate-in fade-in duration-300">
                                    <button 
                                        type="button"
                                        onClick={() => handleInputChange('deliveryMethod', 0)}
                                        className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${formData.deliveryMethod === 0 ? "border-blue-600 bg-blue-50" : "border-gray-100"}`}
                                    >
                                        Відділення / Поштомат
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => handleInputChange('deliveryMethod', 1)}
                                        className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${formData.deliveryMethod === 1 ? "border-blue-600 bg-blue-50" : "border-gray-100"}`}
                                    >
                                        Кур'єр Нова Пошта
                                    </button>
                                </div>
                            )}

                            {formData.deliveryMethod === 0 && formData.cityRef && (
                                <div className="animate-in slide-in-from-top-2 duration-300">
                                    <label className="block text-sm font-medium text-gray-500 mb-2">Оберіть відділення *</label>
                                    
                                    {/* ЗАМІНИВ Select на AsyncSelect */}
                                    <AsyncSelect 
                                        key={`warehouse-${formData.cityRef}`} // Оновлюємо список при зміні міста
                                        loadOptions={loadWarehouses}
                                        defaultOptions // Відразу завантажить перші відділення міста
                                        styles={getSelectStyles(!!getErrorText('warehouseRef'))}
                                        placeholder="Почніть вводити номер або адресу..."
                                        loadingMessage={() => "Пошук..."}
                                        noOptionsMessage={() => "Відділень не знайдено"}
                                        value={formData.warehouseRef ? { label: formData.warehouseName, value: formData.warehouseRef } : null}
                                        onChange={(opt) => {
                                            handleInputChange('warehouseRef', opt?.value || "");
                                            handleInputChange('warehouseName', opt?.label || "");
                                        }}
                                    />
                                    {getErrorText('warehouseRef') && <p className="text-red-500 text-xs font-bold mt-1.5 ml-1">{getErrorText('warehouseRef')}</p>}
                                </div>
                            )}

                            {formData.deliveryMethod === 1 && formData.cityRef && (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-in slide-in-from-top-2">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-500 mb-2">Вулиця *</label>
                                        <AsyncSelect
                                            loadOptions={loadStreets}
                                            styles={getSelectStyles(!!getErrorText('streetRef') || !!getErrorText('streetName'))}
                                            placeholder="Почніть вводити назву..."
                                            noOptionsMessage={() => "Вулицю не знайдено"}
                                            key={`street-${formData.cityRef}-${formData.streetRef}`}
                                            onChange={(opt) => {
                                                handleInputChange('streetRef', opt?.value || "");
                                                handleInputChange('streetName', opt?.label || "");
                                            }}
                                        />
                                        {(getErrorText('streetRef') || getErrorText('streetName')) && (
                                            <p className="text-red-500 text-xs font-bold mt-1.5 ml-1">
                                                {getErrorText('streetRef') || getErrorText('streetName')}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-500 mb-2">Буд./Кв. *</label>
                                        <input 
                                            className={`w-full p-3 border rounded-xl outline-none transition-colors ${getErrorText('house') ? 'border-red-400 focus:ring-2 focus:ring-red-500/20' : 'border-gray-200 focus:ring-2 focus:ring-blue-500'}`} 
                                            placeholder="12/45" 
                                            value={formData.house}
                                            onChange={e => handleInputChange('house', e.target.value)}
                                        />
                                        {getErrorText('house') && <p className="text-red-500 text-xs font-bold mt-1.5 ml-1">{getErrorText('house')}</p>}
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>

                    <section className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <h2 className="text-2xl font-bold">Оплата</h2>
                        </div>
                        <div className="flex flex-col gap-3">
                            <label className="flex items-center gap-3 p-4 border rounded-xl cursor-pointer hover:bg-gray-50">
                                <input 
                                    type="radio" 
                                    name="payment" 
                                    checked={formData.paymentMethod === 0} 
                                    onChange={() => handleInputChange('paymentMethod', 0)}
                                />
                                <span>Оплата під час отримання товару</span>
                            </label>
                        </div>
                    </section>
                </div>

                <div className="lg:col-span-1">
                    <div className="sticky top-24 bg-white p-8 rounded-2xl border border-gray-200 shadow-lg flex flex-col gap-6">
                        <h2 className="text-xl font-bold border-b pb-4">Разом</h2>
                        
                        <div className="flex justify-between text-gray-600">
                            <span>Товари ({cart.items.length})</span>
                            <span>{formatPrice(cart.totalSum)}₴</span>
                        </div>
                        <div className="flex justify-between text-gray-600">
                            <span>Доставка</span>
                            <span className="text-gray-600">За тарифами постачальника</span>
                        </div>
                        
                        <div className="border-t pt-4 flex justify-between items-end">
                            <span className="text-lg font-medium">До сплати:</span>
                            <span className="text-3xl font-black text-slate-800">{formatPrice(cart.totalSum)}₴</span>
                        </div>

                        <button 
                            type="submit"
                            disabled={loading || !formData.cityRef || (formData.deliveryMethod === 0 && !formData.warehouseRef) || (formData.deliveryMethod === 1 && (!formData.streetName || !formData.house))} 
                            className="w-full py-4 bg-green-500 text-white rounded-xl font-bold text-lg hover:bg-green-600 transition-all disabled:bg-gray-300"
                        >
                            {loading ? "Обробка..." : "Підтвердити замовлення"}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    );
}

export default CheckoutPage;