import { Link } from "react-router-dom";
import { MoveRight } from "lucide-react";
import { usePageTitle } from "../hooks/usePageTitle";

function DeliveryPage() {
    usePageTitle("Доставка");
    return (
        <div className="w-full min-h-screen bg-slate-50">
            <div className="container mx-auto px-6 py-8">
                <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                    <Link to="/" className="hover:underline">Головна</Link>
                    <span>&gt;</span>
                    <span className="text-gray-600 font-medium">Доставка</span>
                </nav>

                <div className="p-5 md:p-10 bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <h1 className="text-5xl md:text-6xl font-black text-blue-600 mb-12 mt-8 flex justify-center tracking-tight">
                        Доставка
                    </h1>

                    <section className="mb-12">
                        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">
                            Зручні способи отримання
                        </h2>
                        <div className="space-y-6 text-gray-600 text-lg leading-relaxed">
                            <p>
                                Ми використовуємо послуги компанії «Нова Пошта», щоб забезпечити максимально швидку та надійну доставку ваших замовлень. Ви можете обрати один із трьох варіантів доставки:
                            </p>
                            <ul className="space-y-4 list-disc list-inside">
                                <li>
                                    <strong>У відділення Нової Пошти:</strong> Ви зможете розпакувати та ретельно перевірити техніку безпосередньо у відділенні перед оплатою.
                                </li>
                                <li>
                                    <strong>У поштомат Нової Пошти:</strong> Ідеально підходить для невеликих замовлень (наприклад, оперативна пам'ять, SSD або процесори).
                                </li>
                                <li>
                                    <strong>Кур'єром до дверей:</strong> Кур'єр доставить замовлення прямо до вашого дому чи офісу. Це особливо зручно при замовленні габаритних деталей, таких як корпуси або монітори.
                                </li>
                            </ul>
                        </div>
                    </section>

                    <section className="mb-12">
                        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">
                            Терміни відправки та відстеження
                        </h2>
                        <div className="space-y-4 text-gray-600 text-lg leading-relaxed">
                            <p>
                                Усі замовлення, оформлені та підтверджені до 16:00, ми намагаємося відправляти того ж дня. Замовлення, зроблені пізніше, відправляються наступного робочого дня. Середній час доставки по Україні становить 1-3 дні.
                            </p>
                            <p>
                                Після відправки ми оновимо статус вашого замовлення з номером експрес-накладної (ТТН), за яким зможете відстежувати рух вашої посилки у додатку або на сайті Нової Пошти.
                            </p>
                        </div>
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
    );
}

export default DeliveryPage;