import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link, useParams } from 'react-router-dom';
import agent from '../../../api/axios';
import { Save, Plus, Trash2, ImageIcon, Package, Tag, List, Layers, ChevronLeft, X } from 'lucide-react';
import { useConfirm } from '../../context/ModalContext';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function ProductEditAdminPage() {
    usePageTitle("Адмін - Редагування товару");
    const { id } = useParams();
    const navigate = useNavigate();
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState([]);
    const [availableSpecs, setAvailableSpecs] = useState([]);
    const [errors, setErrors] = useState({});
    const initialCategoryRef = useRef(null);

    const { showConfirm } = useConfirm();

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        stock: 0,
        categoryId: '',
        imageUrls: [''],
        specifications: []
    });

    useEffect(() => {
        const loadData = async () => {
            setLoadingProducts(true);
            try {
                const catResponse = await agent.get('/category');
                const list = [];
                const flatten = (items, level = 0) => {
                    items.forEach(cat => {
                        list.push({ ...cat, label: "— ".repeat(level) + cat.name });
                        if (cat.children && cat.children.length > 0) {
                            flatten(cat.children, level + 1);
                        }
                    });
                };
                flatten(catResponse.data);
                setCategories(list);

                const productResponse = await agent.get(`/product/admin/${id}`);
                const product = productResponse.data;

                initialCategoryRef.current = product.categoryId;

                setFormData({
                    name: product.name || '',
                    description: product.description || '',
                    price: product.price || 0,
                    stock: product.stock || 0,
                    categoryId: product.categoryId || '',
                    imageUrls: product.imageUrls?.length > 0 ? product.imageUrls : [''],
                    specifications: product.specifications || product.productSpecifications || []
                });

            } catch (ex) {
                console.error("Помилка завантаження даних", ex);
                await showConfirm({
                    type: 'alert',
                    title: "Не вдалося завантажити дані товару",
                    confirmText: 'Ок',
                    variant: 'danger'
                });
                navigate('/admin/products');
            } finally {
                setLoadingProducts(false);
            }
        };

        if (id) loadData();
    }, [id, navigate]);

    useEffect(() => {
        if (!formData.categoryId) {
            setAvailableSpecs([]);
            return;
        }

        const fetchSpecs = async () => {
            try {
                const response = await agent.get(`/category/${formData.categoryId}/specifications`);
                setAvailableSpecs(response.data);

                if (formData.categoryId !== initialCategoryRef.current) {
                    setFormData(prev => ({ ...prev, specifications: [] }));
                    initialCategoryRef.current = null;
                }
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
                const newUrl = new URL(string);
                return newUrl.protocol === 'http:' || newUrl.protocol === 'https:';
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

            const productUpdateDto = {
                name: formData.name.trim(),
                description: formData.description.trim() || null,
                price: parseFloat(formData.price) || 0,
                stock: parseInt(formData.stock) || 0,
                categoryId: parseInt(formData.categoryId) || 0,
                imageUrls: filledImages,
                productSpecifications: formData.specifications
            };

            await agent.put(`/product/${id}`, productUpdateDto);
            navigate('/admin/products');
        } catch (ex) {
            const errorData = ex.response?.data;
            if (errorData?.errors) {
                setErrors(errorData.errors);
            } else {
                await showConfirm({
                    type: 'info',
                    title: 'Помилка',
                    message: "Помилка при оновленні товару",
                    confirmText: 'Ок',
                    variant: 'danger'
                });
            }
        } finally {
            setLoading(false);
        }
    };

    if (loadingProducts) {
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
        <div className="space-y-6 pb-20 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <h1 className="text-3xl font-black text-slate-900">Редагувати товар</h1>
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
                                        {url && (
                                            <div className="absolute right-2 top-1.5 size-8 rounded-lg overflow-hidden border border-gray-200 bg-white">
                                                <img src={url} alt="" className="w-full h-full object-cover" onError={(e) => e.target.src = '/placeholder.jpg'} />
                                            </div>
                                        )}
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
                                    onKeyDown={(e) => {
                                        if (['-', '+', 'e', 'E'].includes(e.key)) {
                                            e.preventDefault();
                                        }
                                    }}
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
                                    onKeyDown={(e) => {
                                        if (['-', '+', 'e', 'E'].includes(e.key)) {
                                            e.preventDefault();
                                        }
                                    }}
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