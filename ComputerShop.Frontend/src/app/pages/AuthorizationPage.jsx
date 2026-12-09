import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthInput } from '../components/ui/AuthInput';
import { useAuth } from '../context/AuthContext';
import agent from '../../api/axios';
import { PhoneInput } from '../components/ui/PhoneInput';
import { usePageTitle } from '../hooks/usePageTitle';
import { getErrorMessage } from '../../utils/apiError';

function AuthorizationPage() {
    usePageTitle("Авторизація")

    const navigate = useNavigate();
    const [authMode, setAuthMode] = useState('login');
    const [fieldErrors, setFieldErrors] = useState({});
    const [generalError, setGeneralError] = useState(""); 
    const isLogin = authMode === 'login';
    const { login } = useAuth();
    
    const [formData, setFormData] = useState({
        name: '',
        surname: '',
        patronymic: '',
        email: '',
        phoneNumber: '',
        password: '',
        passwordConfirm: ''
    });

    const toggleAuthMode = () => {
        setAuthMode(isLogin ? 'register' : 'login');
        setFieldErrors({});
        setGeneralError("");
    };

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        
        if (fieldErrors[name]) {
            setFieldErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[name];
                return newErrors;
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFieldErrors({});
        setGeneralError("");

        try {
            if (isLogin) {
                const response = await agent.post("/auth/login", {
                    email: formData.email,
                    password: formData.password
                });
                login(response.data);
            } else {
                if (formData.password !== formData.passwordConfirm) {
                    setFieldErrors({ passwordConfirm: "Паролі не збігаються!" });
                    return;
                }
                const { patronymic, ...rest } = formData;
                const registerData = {
                    ...rest,
                    patronymic: patronymic.trim() === "" ? null : patronymic 
                };
                const response = await agent.post("/auth/register", registerData);
                login(response.data);
            }
            navigate("/");
        } catch (ex) {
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
            setGeneralError(getErrorMessage(ex, {
                400: "Невірні дані. Перевірте введену інформацію.",
                401: "Невірна електронна пошта або пароль.",
                409: "Користувач з такою електронною поштою чи номером телефону вже існує.",
                429: "Забагато спроб. Зачекайте кілька секунд і спробуйте знову",
            }, "Помилка авторизації. Спробуйте ще раз."));
        }
    };

    return (
        <div className="w-full min-h-screen bg-slate-50">
            <div className="container mx-auto px-6 py-8">
                <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                    <Link to="/" className="hover:underline">Головна</Link>
                    <span>&gt;</span>
                    <Link to="/account" className="hover:underline">Особистий кабінет</Link>
                    <span>&gt;</span>
                    <span className="text-gray-600">Авторизація</span>
                </nav>

                <h1 className="text-4xl font-bold text-slate-950 mb-10 md:mb-12">
                    {isLogin ? 'Вхід' : 'Реєстрація'}
                </h1>

                <div className="bg-white p-10 md:p-16 rounded-2xl border border-gray-200 shadow-sm max-w-3xl mx-auto mt-10">
                    <form onSubmit={handleSubmit} autoComplete='off' className="flex flex-col gap-6 items-center">
                        <div style={{ position: 'absolute', left: '-9999px', top: '-9999px' }}>
                            <input type="text" name="fake_email" />
                            <input type="password" name="fake_password" />
                        </div>
                        <div className={`grid gap-6 w-full ${isLogin ? 'max-w-md' : 'md:grid-cols-2'}`}>
                            {!isLogin && (
                                <>
                                    <AuthInput label="Прізвище" name="surname" placeholder="Введіть прізвище" onChange={handleFormChange} error={fieldErrors.surname} required />
                                    <AuthInput label="Ім'я" name="name" placeholder="Введіть ім'я" onChange={handleFormChange} error={fieldErrors.name} required />
                                    <AuthInput label="По-батькові" name="patronymic" placeholder="Введіть по батькові" onChange={handleFormChange} error={fieldErrors.patronymic} />
                                    <PhoneInput label="Телефон" name="phoneNumber" value={formData.phoneNumber} onChange={handleFormChange} error={fieldErrors.phoneNumber} required />
                                </>
                            )}
                            <AuthInput label="Електронна пошта" name="email" placeholder="Введіть електронну пошту" onChange={handleFormChange} type="email" error={fieldErrors.email} required />
                            <AuthInput label="Пароль" name="password" placeholder="Введіть пароль" autoComplete='new-password' onChange={handleFormChange} type="password" error={fieldErrors.password} required />
                            {!isLogin && (
                                <AuthInput label="Підтвердження паролю" name="passwordConfirm" autoComplete='one-time-code' placeholder="Підтвердіть пароль" onChange={handleFormChange} type="password" error={fieldErrors.passwordConfirm} required />
                            )}
                        </div>
                        
                        {generalError && (
                            <div className="w-full max-w-xs text-center p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg">
                                {generalError}
                            </div>
                        )}

                        <div className="flex flex-col gap-4 w-full max-w-xs mt-6">
                            <div className="text-center text-sm text-gray-500">
                                {isLogin ? 'Не маєте акаунта? ' : 'Вже маєте акаунт? '}
                                <button type="button" onClick={toggleAuthMode} className="text-blue-500 font-bold hover:underline">
                                    {isLogin ? 'Реєстрація' : 'Увійти'}
                                </button>
                            </div>

                            <button type="submit" className="w-full py-3 bg-blue-700 text-white rounded-xl font-bold hover:bg-blue-800 shadow-lg transition-all active:scale-95">
                                {isLogin ? 'Увійти' : 'Зареєструватися'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default AuthorizationPage;