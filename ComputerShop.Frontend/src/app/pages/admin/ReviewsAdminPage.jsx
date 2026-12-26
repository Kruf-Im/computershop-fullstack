import { useEffect, useState, useCallback } from 'react';
import { CheckCircle, XCircle, Trash2, Star, Clock, Filter, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import agent from '../../../api/axios';
import { Link } from 'react-router-dom';
import { useConfirm } from '../../context/ModalContext';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function ReviewsAdminPage() {
    usePageTitle("Адмін - Відгуки");
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [totalCount, setTotalCount] = useState(0);
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState("all");
    const [orderBy, setOrderBy] = useState("newest");

    const { showConfirm } = useConfirm();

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
            console.error(ex);
            await showConfirm({
                type: 'info',
                title: 'Помилка',
                message: "Не вдалося змінити статус відгуку",
                confirmText: 'Ок',
                variant: 'danger'
            });
        }
    };

    const handleDelete = async (id) => {
        const isConfirmed = await showConfirm({
            title: 'Видалення відгуку',
            message: 'Ви впевнені, що хочете видалити цей відгук? Цю дію неможливо скасувати.',
            confirmText: 'Видалити',
            variant: 'danger'
        });
        if (!isConfirmed)
            return;
        try {
            await agent.delete(`/reviews/${id}`);
            fetchReviews();
        } catch (ex) {
            console.error(ex);
            await showConfirm({
                type: 'info',
                title: 'Помилка',
                message: "Помилка при видаленні відгуку",
                confirmText: 'Ок',
                variant: 'danger'
            });
        }
    };

    return (
        <div className="space-y-4 md:space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h1 className="text-2xl md:text-3xl font-black text-slate-900">Управління відгуками</h1>
                
                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 w-full md:w-auto">
                    <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl px-3 py-2 shadow-sm w-full sm:w-auto">
                        <select 
                            value={orderBy} 
                            onChange={(e) => {setOrderBy(e.target.value); setPage(1);}}
                            className="w-full text-sm font-medium outline-none bg-transparent cursor-pointer"
                        >
                            <option value="newest">Спочатку нові</option>
                            <option value="oldest">Спочатку старі</option>
                        </select>
                    </div>

                    <div className="flex bg-gray-200/50 p-1 rounded-xl shadow-inner w-full sm:w-auto overflow-x-auto hide-scrollbar">
                        {[
                            { id: 'all', label: 'Всі' },
                            { id: 'pending', label: 'Очікують' },
                            { id: 'approved', label: 'Схвалені' }
                        ].map((t) => (
                            <button
                                key={t.id}
                                onClick={() => {setStatus(t.id); setPage(1);}}
                                className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all whitespace-nowrap ${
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

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
                <div className="overflow-x-auto custom-scrollbar w-full">
                    <table className="w-full text-left border-collapse min-w-[900px]">
                        <thead className="bg-slate-50 border-b border-gray-200">
                            <tr>
                                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap w-[20%]">Користувач / Дата</th>
                                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap w-[40%]">Товар / Відгук</th>
                                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap w-[10%]">Оцінка</th>
                                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap w-[15%]">Статус</th>
                                <th className="p-4 text-xs font-bold text-gray-400 uppercase tracking-wider whitespace-nowrap text-right w-[15%]">Дії</th>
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
                                    <td className="p-4 align-top">
                                        <div className="font-bold text-slate-900 whitespace-nowrap">{r.userName}</div>
                                        <div className="text-xs text-gray-400 flex items-center gap-1 mt-1 whitespace-nowrap">
                                            {new Date(r.createdAt).toLocaleDateString('uk-UA')}
                                        </div>
                                    </td>
                                    <td className="p-4 align-top">
                                        <div className="min-w-[250px] max-w-md">
                                            <div className="text-sm font-bold text-blue-600 truncate mb-1.5" title={r.productName}>
                                                <Link to={`/product/${r.productId}`} className="hover:underline">
                                                    {r.productName}
                                                </Link>
                                            </div>
                                            <p className="text-sm text-slate-600 line-clamp-3 wrap-break-word italic">
                                                "{r.message}"
                                            </p>
                                        </div>
                                    </td>
                                    <td className="p-4 align-top">
                                        <div className="flex items-center gap-1 text-yellow-400 px-2 py-1 w-fit rounded-lg">
                                            <Star size={14} className="fill-yellow-400" />
                                            <span className="font-bold text-sm text-yellow-600">{r.rating}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 align-top">
                                        {r.isApproved ? (
                                            <span className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-full text-xs font-bold bg-green-100 text-green-700 whitespace-nowrap">
                                                Підтверджено
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 py-1.5 px-3 rounded-full text-xs font-bold bg-red-100 text-red-700 whitespace-nowrap">
                                                Очікує підтвердження
                                            </span>
                                        )}
                                    </td>
                                    <td className="p-4 text-right align-top">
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
                                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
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
                    <div className="p-4 bg-slate-50 border-t border-gray-200 flex flex-wrap items-center justify-between gap-4 mt-auto">
                        <span className="text-sm text-gray-500 font-medium whitespace-nowrap">
                            Всього: <span className="text-slate-900">{totalCount}</span>
                        </span>
                        <div className="flex items-center gap-2">
                            <button 
                                disabled={page === 1}
                                onClick={() => setPage(page - 1)}
                                className="p-2 bg-white rounded-lg hover:bg-slate-100 border border-gray-200 disabled:opacity-30 cursor-pointer shadow-sm transition-all"
                            >
                                <ChevronLeft size={18} />
                            </button>
                            <span className="text-sm font-bold w-10 text-center">{page}</span>
                            <button 
                                disabled={reviews.length < 8}
                                onClick={() => setPage(page + 1)}
                                className="p-2 bg-white rounded-lg hover:bg-slate-100 border border-gray-200 disabled:opacity-30 cursor-pointer shadow-sm transition-all"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
            
            <style dangerouslySetInnerHTML={{
                __html: `
                .hide-scrollbar::-webkit-scrollbar {
                    display: none;
                }
                .hide-scrollbar {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}} />
        </div>
    );
}