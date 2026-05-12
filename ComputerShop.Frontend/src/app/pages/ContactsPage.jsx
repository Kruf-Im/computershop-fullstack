import { Link } from "react-router-dom";
import { Phone, Send, Mail, Clock, MapPin } from "lucide-react";
import { usePageTitle } from "../hooks/usePageTitle";
function ContactsPage(){
    usePageTitle("Контакти");
    return(
        <div className="w-full min-h-screen bg-slate-50 pb-16">
            <div className="container mx-auto px-6 py-8">
                <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                    <Link to="/" className="hover:underline">Головна</Link>
                    <span>&gt;</span>
                    <span className="text-gray-600">Контакти</span>
                </nav>

                <h1 className="text-4xl font-bold text-slate-950 mb-2 md:mb-6">
                    Контакти
                </h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                    <div className="lg:col-span-1 space-y-6">
                        <div className="p-8 bg-white rounded-3xl border border-gray-100 shadow-sm space-y-8">
                            <div>
                                <div className="flex items-center gap-3 text-blue-600 mb-4">
                                    <Phone className="size-5" />
                                    <h3 className="font-bold text-slate-900 text-lg">Телефони</h3>
                                </div>
                                <ul className="space-y-2 text-slate-600 font-medium ml-8">
                                    <li><a href="tel:+380999999999" className="hover:text-blue-600 transition-colors">+38 (099) 999-99-99</a></li>
                                    <li><a href="tel:+380999999999" className="hover:text-blue-600 transition-colors">+38 (099) 999-99-99</a></li>
                                    <li><a href="tel:+380992197930" className="hover:text-blue-600 transition-colors">+38 (099) 219-79-30</a></li>
                                </ul>
                            </div>

                            <div className="pt-3 border-t border-gray-50">
                                <div className="space-y-4">
                                    <a href="https://t.me/KruFIm" target="_blank" className="flex items-center gap-3 group">
                                        <div>
                                            <Send className="size-5 text-blue-600" />
                                        </div>
                                        <span className="font-bold text-slate-700">Наш телеграм</span>
                                    </a>
                                    <a href="mailto:support@pcbitstore.ua" className="flex items-center gap-3 group">
                                        <div>
                                            <Mail className="size-5 text-slate-600" />
                                        </div>
                                        <span className="font-bold text-slate-700">support@pcbitstore.ua</span>
                                    </a>
                                </div>
                            </div>

                            <div className="pt-3 border-t border-gray-50">
                                <div className="flex items-center gap-3 text-orange-500 mb-4">
                                    <Clock className="size-5" />
                                    <h3 className="font-bold text-slate-900 text-lg">Графік роботи</h3>
                                </div>
                                <ul className="ml-8 space-y-1 text-sm text-slate-600">
                                    <li className="flex justify-between"><span>Пн – Пт:</span> <span className="font-bold text-slate-900">10:00 – 20:00</span></li>
                                    <li className="flex justify-between"><span>Сб:</span> <span className="font-bold text-slate-900">11:00 – 18:00</span></li>
                                    <li className="flex justify-between text-red-500"><span>Нд:</span> <span className="font-bold">Вихідний</span></li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-2 space-y-6">
                        <div className="p-5 bg-white rounded-3xl border border-gray-100 shadow-sm h-full flex flex-col">
                            <div className="flex items-start gap-3 mb-6 p-3">
                                <MapPin className="size-6 text-red-500 shrink-0 mt-1" />
                                <div>
                                    <h3 className="font-bold text-slate-900 text-xl">Наша адреса</h3>
                                    <p className="text-gray-500">м. Богодухів, вул. Ринковий провулок, 13</p>
                                </div>
                            </div>
                            <div className="flex-grow rounded-2xl overflow-hidden border border-gray-100 min-h-[400px]">
                                <iframe 
                                    src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d2556.0001519585635!2d35.527274263351394!3d50.16113379114512!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1suk!2sua!4v1774802965498!5m2!1suk!2sua"
                                    width="100%" 
                                    height="100%" 
                                    style={{ border: 0 }} 
                                    allowFullScreen="" 
                                    loading="lazy" 
                                    referrerPolicy="no-referrer-when-downgrade"
                                    title="Наша адреса"
                                ></iframe>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ContactsPage;