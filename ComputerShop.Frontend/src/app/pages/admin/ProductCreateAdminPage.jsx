import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import agent from '../../../api/axios';
import { Save, Plus, Trash2, ImageIcon, Package, Tag, List, Layers, ChevronLeft, X } from 'lucide-react';
import { useConfirm } from '../../context/ModalContext';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function ProductCreateAdminPage() {
    usePageTitle("Адмін - Додати товар");
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);
    const [availableSpecs, setAvailableSpecs] = useState([]); 
    const [errors, setErrors] = useState({});
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        stock: 0,
        categoryId: '',
        imageUrls: [''], 
        specifications: [] 
    });

    const { showConfirm } = useConfirm();

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const response = await agent.get('/category');
                const list = [];
                const flatten = (items, level = 0) => {
                    items.forEach(cat => {
                        list.push({ ...cat, label: "— ".repeat(level) + cat.name });
                        if (cat.children && cat.children.length > 0) {
                            flatten(cat.children, level + 1);
                        }
                    });
                };
                flatten(response.data);
                setCategories(list);
            } catch (ex) {
                console.error("Помилка завантаження категорій", ex);
            }
        };
        fetchCategories();
    }, []);

    useEffect(() => {
        if (!formData.categoryId) {
            setAvailableSpecs([]);
            return;
        }

        const fetchSpecs = async () => {
            try {
                const response = await agent.get(`/category/${formData.categoryId}/specifications`);
                setAvailableSpecs(response.data);
                setFormData(prev => ({ ...prev, specifications: [] }));
            } catch (ex) {
                console.error("Помилка завантаження характеристик", ex);
            }
        };
        fetchSpecs();
    }, [formData.categoryId]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        
        if (errors[name] || errors[name.charAt(0).toUpperCase() + name.slice(1)]) {
            setErrors(prev => ({ ...prev, [name]: null, [name.charAt(0).toUpperCase() + name.slice(1)]: null }));
        }
    };
    const handleImageChange = (index, value) => {
        const newUrls = [...formData.imageUrls];
        newUrls[index] = value;
        setFormData(prev => ({ ...prev, imageUrls: newUrls }));
    };
    const addImage = () => {
        if (formData.imageUrls.length < 8) {
            setFormData(prev => ({ ...prev, imageUrls: [...prev.imageUrls, ''] }));
        }
    };
    const removeImage = (index) => {
        const newUrls = formData.imageUrls.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, imageUrls: newUrls.length ? newUrls : [''] }));
    };
    const handleSpecChange = (keyId, value) => {
        setFormData(prev => {
            const filtered = prev.specifications.filter(s => s.specificationKeyId !== keyId);
            if (value.trim() === "") 
                return { ...prev, specifications: filtered };
            return { 
                ...prev, 
                specifications: [...filtered, { specificationKeyId: keyId, value }] 
            };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrors({});

        const isValidHttpUrl = (string) => {
            try {
                const url = new URL(string);
                return url.protocol === 'http:' || url.protocol === 'https:';
            } catch (ex) {
                console.error(ex);
                return false;
            }
        };

        try {
            const filledImages = formData.imageUrls.filter(url => url.trim() !== '');
        
            if (filledImages.length === 0) {
                setErrors({ ImageUrls: ["Товар повинен мати хоча б 1 зображення"] });
                setLoading(false);
                return;
            }

            const invalidUrls = filledImages.filter(url => !isValidHttpUrl(url));
            if (invalidUrls.length > 0) {
                setErrors({ ImageUrls: ["Одне з посилань має неправильний формат"] });
                setLoading(false);
                return;
            }

            const productCreateDto = {
                name: formData.name.trim(),
                description: formData.description.trim() || null,
                price: parseFloat(formData.price) || 0,
                stock: parseInt(formData.stock) || 0,
                categoryId: parseInt(formData.categoryId) || 0,
                imageUrls: filledImages,
                specifications: formData.specifications
            };

            await agent.post('/product', productCreateDto);
            navigate('/admin/products');
        } catch (ex) {
            const errorData = ex.response?.data;
            if (errorData?.errors) {
                setErrors(errorData.errors);
            } else {
                await showConfirm({
                    type: 'info',
                    title: 'Помилка',
                    message: "Помилка при створенні товару",
                    confirmText: 'Ок',
                    variant: 'danger'
                });
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <h1 className="text-3xl font-black text-slate-900">Додати товар</h1>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                    <button
                        onClick={() => {navigate('/admin/products')}}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 bg-gray-200 text-gray-700 px-8 py-3 rounded-2xl font-bold hover:bg-gray-300 transition-all"
                    >
                        <X size={20} /> Скасувати
                    </button>
                    
                    <button
                        onClick={handleSubmit}
                        disabled={loading}
                        className="flex items-center justify-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-sm"
                    >
                        <Save size={20} /> {loading ? 'Збереження...' : 'Зберегти'}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-8 flex flex-col gap-6">
                    <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-200 shadow-sm space-y-6">
                        <div className="flex items-center gap-2 font-bold text-gray-900 border-b pb-2 mb-2">
                            Основна інформація
                        </div>
                        <div className="grid gap-6">
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Назва товару</label>
                                <input
                                    name="name"
                                    value={formData.name}
                                    maxLength={200}
                                    minLength={5}
                                    autoComplete='off'
                                    onChange={handleInputChange}
                                    className={`w-full p-2 bg-slate-50 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500 
                                        ${errors.Name ? 'border-red-400 focus:ring-2 focus:ring-red-500/20' : 'border-gray-200 focus:ring-2 focus:ring-blue-500'}`}
                                    placeholder="Введіть назву товару"
                                />
                                {errors.Name && <p className="text-red-500 text-xs font-bold mt-2 ml-1">{errors.Name[0]}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Опис</label>
                                <textarea
                                    name="description"
                                    maxLength={4000}
                                    rows="6"
                                    value={formData.description}
                                    autoComplete='off'
                                    onChange={handleInputChange}
                                    className={`w-full min-h-25 p-2 bg-slate-50 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500 
                                        ${errors.Description ? 'border-red-400 focus:ring-2 focus:ring-red-500/20' : 'border-gray-200 focus:ring-2 focus:ring-blue-500'}`}
                                    placeholder="Введіть опис товару"
                                />
                                {errors.Description && <p className="text-red-500 text-xs font-bold mt-2 ml-1">{errors.Description[0]}</p>}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-200 shadow-sm space-y-6">
                        <div className="flex items-center justify-between text-gray-900 border-b pb-2 mb-2">
                            <div className="flex items-center gap-2 font-bold text-gray-900">
                                Зображення ({formData.imageUrls.filter(u => u).length} / 8)
                            </div>
                        </div>
                        
                        {errors.ImageUrls && <p className="text-red-500 text-xs font-bold mb-2">{errors.ImageUrls[0]}</p>}

                        <div className="grid gap-4">
                            {formData.imageUrls.map((url, index) => (
                                <div key={index} className="flex gap-3 animate-in slide-in-from-left-2">
                                    <div className="flex-1 relative">
                                        <input
                                            value={url}
                                            autoComplete='off'
                                            onChange={(e) => handleImageChange(index, e.target.value)}
                                            className="w-full p-3 bg-slate-50 border border-gray-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500 pr-12"
                                            placeholder={`Введіть URL зображення ${index + 1}`}
                                        />
                                    </div>
                                    <button 
                                        type="button"
                                        onClick={() => removeImage(index)}
                                        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            ))}
                            
                            {formData.imageUrls.length < 8 && (
                                <button
                                    type="button"
                                    onClick={addImage}
                                    className="flex items-center justify-center gap-2 bg-blue-600 text-white px-8 py-3 rounded-2xl font-bold hover:bg-blue-700 transition-all disabled:opacity-50"
                                >
                                    <Plus size={18} /> Додати фото
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-6">
                        <div className="flex items-center gap-2 font-bold text-gray-900 border-b pb-2 mb-2">
                            Параметри
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Ціна (грн)</label>
                                <input
                                    type="number"
                                    name="price"
                                    min="0"
                                    step="0.01"
                                    autoComplete='off'
                                    value={formData.price}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        const safeVal = val === "" ? "" : (val.endsWith('.') ? val : Math.abs(parseFloat(val)).toString());
                                        handleInputChange({ target: { name: "price", value: safeVal } });
                                    }}
                                    onKeyDown={(e) => { if (e.key === '-' || e.key === 'e') e.preventDefault(); }}
                                    className={`w-full p-2 bg-slate-50 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500 
                                        ${errors.Price ? 'border-red-400 focus:ring-2 focus:ring-red-500/20' : 'border-gray-200 focus:ring-2 focus:ring-blue-500'}`}
                                    placeholder="0"
                                />
                                {errors.Price && <p className="text-red-500 text-xs font-bold mt-2 ml-1">{errors.Price[0]}</p>}
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Кількість на складі</label>
                                <input
                                    type="number"
                                    name="stock"
                                    min="0"
                                    autoComplete='off'
                                    value={formData.stock}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        const safeVal = val === "" ? "" : Math.abs(parseInt(val)).toString();
                                        handleInputChange({ target: { name: "stock", value: safeVal } });
                                    }}
                                    onKeyDown={(e) => { if (e.key === '-' || e.key === 'e') e.preventDefault(); }}
                                    className={`w-full p-2 bg-slate-50 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500 
                                        ${errors.Stock ? 'border-red-400 focus:ring-2 focus:ring-red-500/20' : 'border-gray-200 focus:ring-2 focus:ring-blue-500'}`}
                                    placeholder="0"
                                />
                                {errors.Stock && <p className="text-red-500 text-xs font-bold mt-2 ml-1">{errors.Stock[0]}</p>}
                            </div>
                        </div>
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-4">
                        <div className="flex items-center gap-2 font-bold text-gray-900 border-b pb-2 mb-2">
                            Категорія
                        </div>
                        <select
                            name="categoryId"
                            value={formData.categoryId}
                            onChange={handleInputChange}
                            className={`w-full p-4 bg-slate-50 border rounded-2xl font-bold text-slate-800 outline-none cursor-pointer appearance-none
                                ${errors.CategoryId ? 'border-red-400 focus:ring-2 focus:ring-red-500/20' : 'border-gray-200 focus:ring-2 focus:ring-blue-500'}`}
                        >
                            <option value="">Оберіть категорію</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.label}</option>
                            ))}
                        </select>
                        {errors.CategoryId && <p className="text-red-500 text-xs font-bold ml-1">{errors.CategoryId[0]}</p>}
                    </div>

                    {availableSpecs.length > 0 && (
                        <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm space-y-6 animate-in zoom-in-95 duration-300">
                            <div className="flex items-center gap-2 font-bold text-gray-900 border-b pb-2 mb-2">
                                Характеристики
                            </div>
                            <div className="space-y-4">
                                {availableSpecs.map((spec) => (
                                    <div key={spec.id} className="space-y-1">
                                        <label className="block text-xs font-bold text-gray-400 uppercase ml-1">{spec.name}</label>
                                        <input
                                            type="text"
                                            autoComplete='off'
                                            className={`w-full p-2 bg-slate-50 border border-gray-200 rounded-lg text-sm font-medium outline-none focus:ring-2 focus:ring-blue-500`}
                                            placeholder="Введіть значення"
                                            value={formData.specifications.find(s => s.specificationKeyId === spec.id)?.value || ''}
                                            onChange={(e) => handleSpecChange(spec.id, e.target.value)}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}