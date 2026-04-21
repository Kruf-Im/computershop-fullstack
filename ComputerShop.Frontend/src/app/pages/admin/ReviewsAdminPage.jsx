import { useEffect, useState, useCallback } from 'react';
import { CheckCircle, XCircle, Trash2, Star, Clock, Filter,ChevronLeft,ChevronRight,Search} from 'lucide-react';
import agent from '../../../api/axios';
import { Link } from 'react-router-dom';

export default function ReviewsAdminPage() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [totalCount, setTotalCount] = useState(0);
    
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState("all");
    const [orderBy, setOrderBy] = useState("newest");

    const fetchReviews = useCallback(async () => {
        setLoading(true);
        try {
            let url = `/reviews/admin/all?page=${page}&pageSize=8&orderBy=${orderBy}`;
            if (status === "pending") 
                url += "&isApproved=false";
            if (status === "approved") 
                url += "&isApproved=true";

            const res = await agent.get(url);
            setReviews(res.data.items);
            setTotalCount(res.data.totalCount);
        } catch (ex) {
            console.error("Помилка завантаження відгуків:", ex);
        } finally {
            setLoading(false);
        }
    }, [page, status, orderBy]);

    useEffect(() => {
        fetchReviews();
    }, [fetchReviews]);

    const handleApprove = async (id, currentStatus) => {
        try {
            await agent.patch(`/reviews/${id}/approve`, !currentStatus, {
                headers: { 'Content-Type': 'application/json' }
            });
            fetchReviews();
        } catch (ex) {
            alert("Не вдалося змінити статус");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Видалити цей відгук остаточно?")) return;
        try {
            await agent.delete(`/reviews/${id}`);
            fetchReviews();
        } catch (ex) {
            alert("Помилка при видаленні");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h1 className="text-3xl font-black text-slate-900">Управління відгуками</h1>
                
                <div className="flex flex-wrap items-center gap-3">
                    {/* Сортування */}
                    <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm">
                        <select 
                            value={orderBy} 
                            onChange={(e) => {setOrderBy(e.target.value); setPage(1);}}
                            className="text-sm font-medium outline-none bg-transparent cursor-pointer"
                        >
                            <option value="newest">Спочатку нові</option>
                            <option value="oldest">Спочатку старі</option>
                        </select>
                    </div>

                    {/* Статус */}
                    <div className="flex bg-gray-200/50 p-1 rounded-xl shadow-inner">
                        {[
                            { id: 'all', label: 'Всі' },
                            { id: 'pending', label: 'Очікують' },
                            { id: 'approved', label: 'Схвалені' }
                        ].map((t) => (
                            <button
                                key={t.id}
                                onClick={() => {setStatus(t.id); setPage(1);}}
                                className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${
                                    status === t.id 
                                    ? "bg-white text-blue-600 shadow-sm" 
                                    : "text-gray-500 hover:text-gray-700"
                                }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Таблиця */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-slate-50 border-b border-gray-200">
                            <tr>
                                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Користувач / Дата</th>
                                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Товар / Відгук</th>
                                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Оцінка</th>
                                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Статус</th>
                                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Дії</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan="5" className="p-8 bg-gray-50/50"></td>
                                    </tr>
                                ))
                            ) : reviews.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="p-12 text-center text-black font-medium">
                                        Відгуків не знайдено
                                    </td>
                                </tr>
                            ) : reviews.map((r) => (
                                <tr key={r.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="p-4">
                                        <div className="font-bold text-slate-900">{r.userName}</div>
                                        <div className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                                            {new Date(r.createdAt).toLocaleDateString('uk-UA')}
                                        </div>
                                    </td>
                                    <td className="p-4 max-w-xs md:max-w-md">
                                        <div className="text-xs font-bold text-blue-600 truncate mb-1" title={r.productName}>
                                            <Link to={`/product/${r.productId}`} className="hover:underline">
                                                {r.productName}
                                            </Link>
                                        </div>
                                        <p className="text-sm text-slate-600 line-clamp-2 break-words italic">
                                            "{r.message}"
                                        </p>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center gap-1 text-yellow-400 px-2 py-1 w-fit">
                                            <Star size={14} className="fill-yellow-400" />
                                            <span className="font-bold text-sm">{r.rating}</span>
                                        </div>
                                    </td>
                                    <td className="p-4">
                                        {r.isApproved ? (
                                            <span className="inline-flex items-center gap-1.5 py-1 px-2.5 rounded-full text-xs font-bold bg-green-100 text-green-700">
                                                <CheckCircle size={12} /> Підтверджено
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 py-1 px-2.5 rounded-full text-xs font-bold bg-red-100 text-red-700 font-black">
                                                <Clock size={12} /> Очікує підтвердження
                                            </span>
                                        )}
                                    </td>
                                    <td className="p-4 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <button 
                                                onClick={() => handleApprove(r.id, r.isApproved)}
                                                title={r.isApproved ? "Скасувати схвалення" : "Схвалити"}
                                                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                                                    r.isApproved 
                                                    ? "text-red-500 hover:bg-red-50" 
                                                    : "text-green-600 hover:bg-green-50"
                                                }`}
                                            >
                                                {r.isApproved ? <XCircle size={20} /> : <CheckCircle size={20} />}
                                            </button>
                                            <button 
                                                onClick={() => handleDelete(r.id)}
                                                title="Видалити відгук"
                                                className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                            >
                                                <Trash2 size={20} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {totalCount > 8 && (
                    <div className="p-4 bg-slate-50 border-t border-gray-200 flex items-center justify-between">
                        <span className="text-sm text-gray-500 font-medium">
                            Всього: <span className="text-slate-900">{totalCount}</span>
                        </span>
                        <div className="flex items-center gap-2">
                            <button 
                                disabled={page === 1}
                                onClick={() => setPage(page - 1)}
                                className="p-2 rounded-lg hover:bg-white border border-transparent hover:border-gray-200 disabled:opacity-30 cursor-pointer"
                            >
                                <ChevronLeft size={20} />
                            </button>
                            <span className="text-sm font-bold w-8 text-center">{page}</span>
                            <button 
                                disabled={reviews.length < 8}
                                onClick={() => setPage(page + 1)}
                                className="p-2 rounded-lg hover:bg-white border border-transparent hover:border-gray-200 disabled:opacity-30 cursor-pointer"
                            >
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}