import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AsyncSelect from 'react-select/async';
import Select from 'react-select';
import agent from "../../api/axios";
import { useAuth } from "../context/AuthContext";
import { formatPrice } from '../../utils/formatting';
import { CreditCard, Truck, User } from "lucide-react";

function CheckoutPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [cart, setCart] = useState(null);
    const [loading, setLoading] = useState(false);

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

    const loadCities = async (inputValue) => {
        if (inputValue.length < 2) return [];
        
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
        if (inputValue.length < 2 || !formData.cityRef) return [];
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

    const [warehouses, setWarehouses] = useState([]);
    useEffect(() => {
        if (formData.cityRef && formData.deliveryMethod === 0) {
            agent.get(`/NovaPoshta/warehouses?cityRef=${formData.cityRef}`)
                .then(res => setWarehouses(res.data.data.map(w => ({
                    label: w.Description,
                    value: w.Ref
                }))));
        }
    }, [formData.cityRef, formData.deliveryMethod]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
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
            alert(ex.response?.data || "Помилка при створенні замовлення");
        } finally {
            setLoading(false);
        }
    };

    const customSelectStyles = {
        control: (base) => ({
            ...base,
            padding: '2px',
            borderRadius: '0.75rem',
            borderColor: '#e2e8f0',
            backgroundColor: 'white',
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
    };

    if (!cart) return null;

    return (
        <div className="w-full min-h-screen bg-slate-50 py-12">
            <form onSubmit={handleSubmit} className="container mx-auto px-6 grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 flex flex-col gap-8">
                    <section className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <User className="text-blue-600" />
                            <h2 className="text-2xl font-bold">Отримувач</h2>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input 
                                className="p-3 border rounded-xl" 
                                placeholder="Прізвище" 
                                value={formData.surname}
                                onChange={e => setFormData({...formData, surname: e.target.value})}
                                required 
                            />
                            <input 
                                className="p-3 border rounded-xl" 
                                placeholder="Ім'я" 
                                value={formData.name}
                                onChange={e => setFormData({...formData, name: e.target.value})}
                                required 
                            />
                            <input 
                                className="p-3 border rounded-xl" 
                                placeholder="По-батькові" 
                                value={formData.patronymic}
                                onChange={e => setFormData({...formData, patronymic: e.target.value})}
                            />
                            <input 
                                className="p-3 border rounded-xl" 
                                placeholder="Телефон (380...)" 
                                value={formData.phone}
                                onChange={e => setFormData({...formData, phone: e.target.value})}
                                required 
                            />
                        </div>
                    </section>

                    <section className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <Truck className="text-blue-600" />
                            <h2 className="text-2xl font-bold">Доставка</h2>
                        </div>
                        
                        <div className="flex flex-col gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-500 mb-2">Місто *</label>
                                <AsyncSelect
                                    autoComplete="one-time-code"
                                    //cacheOptions
                                    loadOptions={loadCities}
                                    defaultOptions
                                    placeholder="Оберіть місто..."
                                    loadingMessage={() => "Пошук..."}
                                    noOptionsMessage={() => "Місто не знайдено"}
                                    onChange={(opt) => setFormData({ ...formData, cityRef: opt?.value || "", cityName: opt?.label || "" })}
                                    
                                    classNames={{
                                        control: () => "border border-gray-200 rounded-xl p-1",
                                        input: () => "text-slate-900",
                                        singleValue: () => "text-slate-900 font-medium",
                                        menu: () => "bg-white border border-gray-100 shadow-xl rounded-xl mt-2 overflow-hidden z-50",
                                        option: ({ isFocused, isSelected }) => 
                                            `px-4 py-2 cursor-pointer transition-colors ${
                                                isSelected ? "bg-blue-600 text-white" : 
                                                isFocused ? "bg-blue-50 text-blue-700" : 
                                                "bg-white text-slate-700"
                                            }`,
                                        noOptionsMessage: () => "text-gray-400 py-2",
                                        loadingMessage: () => "text-blue-500 py-2",
                                    }}
                                    unstyled
                                />
                            </div>

                            {formData.cityRef && (
                                <div className="grid grid-cols-2 gap-4 animate-in fade-in duration-300">
                                    <button 
                                        type="button"
                                        onClick={() => setFormData({...formData, deliveryMethod: 0})}
                                        className={`p-4 border-2 rounded-xl transition-all ${formData.deliveryMethod === 0 ? "border-blue-600 bg-blue-50" : "border-gray-100"}`}
                                    >
                                        Відділення / Поштомат
                                    </button>
                                    <button 
                                        type="button"
                                        onClick={() => setFormData({...formData, deliveryMethod: 1})}
                                        className={`p-4 border-2 rounded-xl transition-all ${formData.deliveryMethod === 1 ? "border-blue-600 bg-blue-50" : "border-gray-100"}`}
                                    >
                                        Кур'єр Нова Пошта
                                    </button>
                                </div>
                            )}

                            {formData.deliveryMethod === 0 && formData.cityRef && (
                                <div className="animate-in slide-in-from-top-2 duration-300">
                                    <label className="block text-sm font-medium text-gray-500 mb-2">Оберіть відділення *</label>
                                    <Select 
                                        styles={customSelectStyles}
                                        options={warehouses} 
                                        placeholder="Почніть вводити номер або адресу..."
                                        noOptionsMessage={() => "Відділень не знайдено"}
                                        onChange={(opt) => setFormData({...formData, warehouseRef: opt?.value || "", warehouseName: opt?.label || ""})}
                                    />
                                </div>
                            )}

                            {formData.deliveryMethod === 1 && formData.cityRef && (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-in slide-in-from-top-2">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-500 mb-2">Вулиця *</label>
                                        <AsyncSelect
                                            // cacheOptions
                                            loadOptions={loadStreets}
                                            styles={customSelectStyles}
                                            placeholder="Почніть вводити назву..."
                                            noOptionsMessage={() => "Вулицю не знайдено"}
                                            onChange={(opt) => setFormData({...formData, streetRef: opt?.value || "", streetName: opt?.label || ""})}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-500 mb-2">Буд./Кв. *</label>
                                        <input 
                                            className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none" 
                                            placeholder="12/45" 
                                            value={formData.house}
                                            onChange={e => setFormData({...formData, house: e.target.value})}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    </section>

                    <section className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm">
                        <div className="flex items-center gap-3 mb-6">
                            <CreditCard className="text-blue-600" />
                            <h2 className="text-2xl font-bold">Оплата</h2>
                        </div>
                        <div className="flex flex-col gap-3">
                            <label className="flex items-center gap-3 p-4 border rounded-xl cursor-pointer hover:bg-gray-50">
                                <input 
                                    type="radio" 
                                    name="payment" 
                                    checked={formData.paymentMethod === 0} 
                                    onChange={() => setFormData({...formData, paymentMethod: 0})}
                                />
                                <span>Оплата під час отримання товару</span>
                            </label>
                            {/* <label className="flex items-center gap-3 p-4 border rounded-xl cursor-pointer hover:bg-gray-50">
                                <input 
                                    type="radio" 
                                    name="payment" 
                                    checked={formData.paymentMethod === 1} 
                                    onChange={() => setFormData({...formData, paymentMethod: 1})}
                                />
                                <span>Онлайн-оплата (Liqpay)</span>
                            </label> */}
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
                            disabled={loading || !formData.cityRef || (formData.deliveryMethod === 0 && !formData.warehouseRef) || (formData.deliveryMethod === 1 && (!formData.streetName || !formData.house))} // Блокування кнопки, якщо не заповнені обов'язкові поля
                            className="w-full py-4 bg-green-500 text-white rounded-xl font-bold text-lg hover:bg-green-600 transition-all  disabled:bg-gray-300"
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