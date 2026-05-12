import { Link } from "react-router-dom";
import { MoveRight } from "lucide-react";
import { usePageTitle } from "../hooks/usePageTitle";

function AboutPage() {
    usePageTitle('Про нас');
    return (
        <div className="w-full min-h-screen bg-slate-50 pb-16">
            <div className="container mx-auto px-6 py-8">
                <nav className="flex items-center gap-2 text-sm text-gray-400 mb-8">
                    <Link to="/" className="hover:underline">Головна</Link>
                    <span>&gt;</span>
                    <span className="text-gray-600 font-medium">Про нас</span>
                </nav>

                <div className="p-5 bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                    <h1 className="text-5xl md:text-6xl font-black text-blue-600 mb-12 mt-8 flex justify-center tracking-tight">
                        PCbitStore
                    </h1>

                    <section className="mb-12">
                        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">
                            Маленькі мрії та грандіозні плани
                        </h2>
                        <div className="space-y-4 text-gray-600 text-lg leading-relaxed">
                            <p>
                                PCbitStore - це не просто магазин комплектуючих, це місце, де ваші цифрові ідеї отримують потужність. Ми віримо, що кожен користувач заслуговує на найкраще залізо за справедливою ціною.
                            </p>
                            <p>
                                З моменту заснування ми втілюємо маленькі мрії геймерів та грандіозні плани професіоналів. Наша мета - стати вашим надійним партнером у світі комп'ютерних технологій, пропонуючи широкий вибір комплектуючих, які допоможуть вам створити ідеальну машину для роботи та розваг.
                            </p>
                        </div>
                    </section>

                    <section className="mb-12">
                        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">
                            Наша мета - бути корисними
                        </h2>
                        <p className="text-gray-600 text-lg leading-relaxed">
                            Ми віримо, що речі існують для того, щоб робити життя простішим і продуктивнішим. Тому пошук потрібної деталі має бути швидким. Ми допомагаємо знайти саме те, що треба, в одному місці.
                        </p>
                    </section>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-8 py-10 my-10 border-y border-gray-50">
                        <div className="text-center">
                            <div className="text-4xl font-black text-blue-600">100+</div>
                            <div className="text-sm text-gray-400 mt-2 font-medium">товарів у наявності</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-black text-blue-600">100%</div>
                            <div className="text-sm text-gray-400 mt-2 font-medium">задоволених клієнтів</div>
                        </div>
                        <div className="text-center">
                            <div className="text-4xl font-black text-blue-600">24/7</div>
                            <div className="text-sm text-gray-400 mt-2 font-medium">підтримка</div>
                        </div>
                    </div>

                    <section className="mb-3">
                        <h2 className="text-2xl md:text-3xl font-bold text-slate-900 mb-6">
                            Щоб мрії здійснювалися легко
                        </h2>
                        <p className="text-gray-600 text-lg leading-relaxed mb-6">
                            Ми постійно вдосконалюємо сервіс, щоб ви могли отримати своє замовлення максимально швидко. Будь-який товар можна замовити з доставкою по всій Україні.
                        </p>
                    </section>

                    <div className="pt-10 border-t border-gray-50 text-center">
                        <h3 className="text-2xl font-bold text-slate-950 mb-8">Чекаємо вас тут!</h3>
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

export default AboutPage;