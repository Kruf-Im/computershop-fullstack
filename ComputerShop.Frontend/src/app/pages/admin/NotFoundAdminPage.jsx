import { usePageTitle } from "../../hooks/usePageTitle";

function NotFoundAdminPage() {
    usePageTitle("Адмін - Сторінку не знайдено");
    return (
        <div className="p-4">
            <div className="text-center">
                <h1 className="text-6xl font-bold text-gray-800 mb-4">Помилка 404</h1>
                <p className="text-xl text-gray-600 mb-8">
                    Нажаль, запитувану вами сторінку не знайдено. Ймовірно, вона була видалена або переміщена.
                </p>
            </div>
        </div>
    );
}

export default NotFoundAdminPage;