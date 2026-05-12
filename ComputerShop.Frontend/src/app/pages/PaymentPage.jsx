import { Link } from "react-router-dom";
import { MoveRight } from "lucide-react";
import { usePageTitle } from "../hooks/usePageTitle";
function PaymentPage(){
    usePageTitle("Оплата");
    return(
        <div className="w-full min-h-screen bg-slate-50">
            <div className="container mx-auto px-6 py-8">
                <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                    <Link to="/" className="hover:underline">Головна</Link>
                    <span>&gt;</span>
                    <span className="text-gray-600 font-medium">Оплата</span>
                </nav>

                <div className="p-5 md:p-10 bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <h1 className="text-5xl md:text-6xl font-black text-blue-600 mb-12 mt-8 flex justify-center tracking-tight">
                        Оплата
                    </h1>

                    <section className="mb-12">
                        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">
                            Безпечна покупка
                        </h2>
                        <div className="space-y-4 text-gray-600 text-lg leading-relaxed">
                            <p>
                                Наразі в нашому магазині діє єдиний спосіб розрахунку — <strong>післяплата (накладений платіж)</strong>. Ви оплачуєте товар лише після того, як оглянете його у відділенні пошти та переконаєтесь у його цілісності та якості.
                            </p>
                        </div>
                    </section>

                    <section className="mb-12">
                        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">
                            Як це працює?
                        </h2>
                        <ul className="space-y-4 text-gray-600 text-lg leading-relaxed list-disc list-inside">
                            <li>Оформляєте замовлення на сайті.</li>
                            <li>Ми відправляємо товар Новою Поштою.</li>
                            <li>Ви оглядаєте товар у відділенні.</li>
                            <li>Оплачуєте зручним для вас способом (готівкою або банківською карткою оператору пошти).</li>
                        </ul>
                    </section>

                    <div className="pt-10 border-t border-gray-50 text-center">
                        <Link
                            to="/"
                            className="group inline-flex items-center gap-3 bg-blue-600 text-white px-10 py-5 rounded-2xl font-bold text-xl hover:bg-blue-700 transition-all active:scale-95">
                            До магазину<MoveRight />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PaymentPage;