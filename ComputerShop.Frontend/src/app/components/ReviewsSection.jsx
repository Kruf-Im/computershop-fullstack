import { useState, useEffect } from 'react';
import agent from "../../api/axios";
import { Star, MessageCircle, Send, Edit2, X, ChevronLeft, ChevronRight, Trash2, Clock, CheckCircle2 } from 'lucide-react';
import { useConfirm } from '../context/ModalContext';

function ReviewsSection({ productId, currentUser }) {
    const [reviews, setReviews] = useState([]);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [userHasReviewed, setUserHasReviewed] = useState(false);
    const [message, setMessage] = useState("");
    const [rating, setRating] = useState(5);
    const [editingId, setEditingId] = useState(null);
    const isAdmin = currentUser?.role === "Admin";

    const { showConfirm } = useConfirm();

    const fetchReviews = async () => {
        setLoading(true);
        try {
            const res = await agent.get(`/reviews?productId=${productId}&page=${page}&pageSize=3`);

            setReviews(res.data.items || []);
            setTotalPages(res.data.totalPages || 1);
            setTotalCount(res.data.totalCount || 0);

            const found = res.data.items?.some(r => Number(r.userId) === Number(currentUser?.nameid));
            if (found)
                setUserHasReviewed(true);
        } catch (ex) {
            console.error("Помилка завантаження відгуків:", ex);
        }
        finally { setLoading(false); }
    };

    useEffect(() => { fetchReviews(); }, [productId, page]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await agent.put(`/reviews/${editingId}`, { message, rating });
            } else {
                await agent.post(`/reviews`, {
                    message,
                    rating,
                    productId: parseInt(productId)
                });
            }
            setMessage("");
            setRating(5);
            setEditingId(null);
            setShowForm(false);
            fetchReviews();
        } catch (ex) {
            await showConfirm({
                type: 'info',
                title: 'Помилка',
                message: "Помилка при збереженні відгуку",
                confirmText: 'Ок',
                variant: 'danger'
            });
            console.error("Помилка при збереженні відгуку:", ex);
        }
    };

    const handleDelete = async (reviewId) => {
        const isConfirmed = await showConfirm({
            title: 'Видалення відгуку',
            message: 'Ви впевнені, що хочете видалити цей відгук? Цю дію неможливо скасувати.',
            confirmText: 'Видалити',
            variant: 'danger'
        });
        if (!isConfirmed)
            return;
        try {
            await agent.delete(`/reviews/${reviewId}`);
            if (editingId === reviewId) {
                setEditingId(null);
                setMessage("");
                setShowForm(false);
            }
            fetchReviews();
        } catch (ex) {
            await showConfirm({
                type: 'info',
                title: 'Помилка',
                message: "Помилка при видаленні відгуку",
                confirmText: 'Ок',
                variant: 'danger'
            });
            console.error("Помилка видалення відгуку:", ex);
        }
    };

    const handleEdit = (review) => {
        setEditingId(review.id);
        setMessage(review.message);
        setRating(review.rating);
        setShowForm(true);
        window.scrollTo({
            top: document.getElementById('reviews-top').offsetTop - 100,
            behavior: 'smooth'
        });
    };

    return (
        <div id="reviews-top" className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm h-full flex flex-col">
            <div className="flex items-center justify-between mb-6 border-b border-gray-400 pb-4">
                <h3 className="text-xl font-bold flex items-center gap-2"><MessageCircle /> Відгуки ({totalCount})</h3>
                {currentUser && !showForm && !userHasReviewed && (
                    <button
                        onClick={() => setShowForm(true)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold hover:bg-blue-700 transition-all cursor-pointer"
                    >
                        Залишити відгук
                    </button>
                )}
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} className="mb-8 bg-slate-50 p-6 rounded-2xl border border-blue-100 animate-in fade-in slide-in-from-top-2">
                    <div className="flex items-center justify-between mb-4">
                        <span className="font-bold text-slate-900">{editingId ? "Редагування вашого відгуку" : "Ваш відгук"}</span>
                        <button type="button" className="cursor-pointer" onClick={() => { setShowForm(false); setEditingId(null); setMessage(""); }}>
                            <X className="size-5 text-gray-400 hover:text-red-500 transition-colors" />
                        </button>
                    </div>

                    <div className="flex gap-1 mb-4">
                        {[1, 2, 3, 4, 5].map(star => (
                            <Star
                                key={star}
                                onClick={() => setRating(star)}
                                className={`size-6 cursor-pointer transition-colors ${rating >= star ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                            />
                        ))}
                    </div>

                    <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none h-32 mb-4 bg-white"
                        placeholder="Напишіть ваш відгук..."
                        maxLength={500}
                        required
                    />

                    <button type="submit" className="w-full bg-slate-900 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 cursor-pointer transition-all active:scale-95">
                        <Send size={18} /> {editingId ? "Зберегти зміни" : "Залишити відгук"}
                    </button>
                </form>
            )}

            <div className="flex-grow space-y-4">
                {loading ? <div className="text-center py-10 text-gray-400 animate-pulse">Завантаження...</div> :
                    reviews.length === 0 ? <div className="text-center py-10 text-gray-400">На цей товар поки немає відгуків.</div> :
                        reviews.map(r => {
                            const isMyReview = currentUser && Number(r.userId) === Number(currentUser.nameid);

                            return (
                                <div key={r.id} className={`p-4 border rounded-2xl transition-all ${isMyReview ? 'border-blue-200 bg-blue-50/40 shadow-sm' : 'border-gray-600/40 bg-white shadow-sm'}`}>
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <div className="font-bold text-slate-900">{r.userName}</div>
                                                {isMyReview && (
                                                    <span className="text-[9px] bg-blue-600 text-white px-2 py-0.5 rounded-full font-black uppercase">Ви</span>
                                                )}
                                            </div>
                                            <div className="flex text-yellow-400 scale-75 origin-left mt-1">
                                                {[...Array(5)].map((_, i) => (
                                                    <Star key={i} size={16} className={i < r.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-400"} />
                                                ))}
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-2">
                                            <div className="flex items-center gap-3">
                                                {isMyReview && (
                                                    <div className={`flex items-center gap-1 text-xs font-bold uppercase tracking-tight ${r.isApproved ? 'text-green-600' : 'text-orange-500'}`}>
                                                        {r.isApproved ? (
                                                            <div title="Відгук підтверджено"><CheckCircle2 size={16} /></div>
                                                        ) : (
                                                            <><Clock size={16} /> Очікує перевірку</>
                                                        )}
                                                    </div>
                                                )}
                                                <span className="text-l text-gray-400 font-medium">{new Date(r.createdAt).toLocaleDateString()}</span>

                                                {(isMyReview || isAdmin) && (
                                                    <div className="flex items-center gap-1">
                                                        {isMyReview && (
                                                            <button onClick={() => handleEdit(r)} className="p-1.5 text-blue-500 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer">
                                                                <Edit2 size={16} />
                                                            </button>
                                                        )}
                                                        <button onClick={() => handleDelete(r.id)} className="p-1.5 text-red-500 hover:bg-red-100 rounded-lg transition-colors cursor-pointer">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <p className="text-slate-700 text-sm leading-relaxed mt-2 whitespace-pre-line break-words">
                                        {r.message}
                                    </p>
                                </div>
                            );
                        })}
            </div>

            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8 pt-4 border-t border-gray-400">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage(page - 1)}
                        className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 cursor-pointer transition-colors"
                    >
                        <ChevronLeft />
                    </button>

                    <span className="text-sm font-bold bg-blue-50 text-blue-600 px-4 py-2 rounded-lg">
                        {page} / {totalPages}
                    </span>

                    <button
                        disabled={page === totalPages}
                        onClick={() => setPage(page + 1)}
                        className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 cursor-pointer transition-colors"
                    >
                        <ChevronRight />
                    </button>
                </div>
            )}
        </div>
    );
}

export default ReviewsSection;