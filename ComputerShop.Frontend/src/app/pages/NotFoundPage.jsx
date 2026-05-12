import { Link } from 'react-router-dom'
import { usePageTitle } from '../hooks/usePageTitle';


function NotFoundPage() {
    usePageTitle("Сторінку не знайдено");
    return (
        <div className="w-full min-h-screen bg-slate-50">
            <div className="container mx-auto px-6 py-8">
                <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                    <Link to="/" className="hover:underline">Головна</Link>
                    <span>&gt;</span>
                    <span className="text-gray-600 font-medium">Сторінку не знайдено</span>
                </nav>

                <div className="text-center mt-16 py-64 bg-white rounded-lg shadow-md">
                    <h1 className="text-6xl font-bold text-gray-800 mb-4">Помилка 404</h1>
                    <p className="text-xl text-gray-600 mb-8">
                        Нажаль, запитувану вами сторінку не знайдено. Ймовірно, вона була видалена або переміщена.
                    </p>
                    <Link to="/" className="inline-block bg-blue-600 text-white font-medium px-6 py-3 rounded-lg hover:bg-blue-700 transition">
                        Повернутися на головну
                    </Link>
                </div>
            </div>
        </div>
    )
}

export default NotFoundPage;