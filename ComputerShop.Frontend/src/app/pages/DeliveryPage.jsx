import { Link } from "react-router-dom";
function DeliveryPage(){
    return(
        <div className="w-full min-h-screen bg-slate-50">
            <div className="container mx-auto px-6 py-8">
                
                {/* Breadcrumbs */}
                <nav className="flex items-center gap-2 text-sm text-gray-400 mb-4">
                    <Link to="/" className="hover:underline">Головна</Link>
                    <span>&gt;</span>
                    <span className="text-gray-600">Доставка</span>
                </nav>

                {/* Title */}
                <h1 className="text-4xl font-bold text-slate-950 mb-10 md:mb-12">
                    Доставка
                </h1>
            </div>
        </div>
    )
}

export default DeliveryPage;