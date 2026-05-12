import { useEffect, useState, useCallback } from 'react';
import agent from '../../../api/axios';
import { formatPrice } from '../../../utils/formatting';
import { DollarSign, ShoppingCart, TrendingUp, Package } from 'lucide-react';
import { ResponsiveContainer, ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { usePageTitle } from '../../hooks/usePageTitle';

export default function DashboardAdminPage() {
    usePageTitle("Адмін - Головна");
    const [data, setData] = useState({ revenue: 0, sales: 0, averageSaleRevenue: 0, products: 0 });
    const [chartData, setChartData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [period, setPeriod] = useState('month');

    const periods = [
        { id: 'today', label: 'Сьогодні' },
        { id: 'week', label: 'Тиждень' },
        { id: 'month', label: 'Місяць' },
        { id: 'year', label: 'Рік' },
        { id: 'all', label: 'За весь час' },
    ];

    const fetchSummary = useCallback(async () => {
        setLoading(true);
        try {
            const [summaryRes, chartRes] = await Promise.all([
                agent.get(`/Stats/summary?period=${period}`),
                agent.get(`/Stats/chart?period=${period}`)
            ]);

            setData(summaryRes.data);
            setChartData(chartRes.data);
        } catch (ex) {
            console.error("Error loading stats:", ex);
        } finally {
            setLoading(false);
        }
    }, [period]);

    useEffect(() => {
        fetchSummary();
    }, [fetchSummary]);

    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white p-3 rounded-xl border border-gray-100 shadow-lg">
                    <p className="font-bold text-slate-800 mb-2">{label}</p>
                    {payload.map((entry, index) => (
                        <p key={index} className="text-sm font-medium" style={{ color: entry.color }}>
                            {entry.name}: {entry.dataKey === 'revenue' ? `${formatPrice(entry.value)} ₴` : entry.value}
                        </p>
                    ))}
                </div>
            );
        }
        return null;
    };

    if (loading) {
        return (
            <div className="w-full min-h-screen bg-slate-50 flex items-center justify-center pb-16">
                <svg className="w-12 h-12 text-gray-300 animate-spin" viewBox="0 0 64 64" fill="none"
                    xmlns="http://www.w3.org/2000/svg" width="24" height="24">
                    <path
                        d="M32 3C35.8083 3 39.5794 3.75011 43.0978 5.20749C46.6163 6.66488 49.8132 8.80101 52.5061 11.4939C55.199 14.1868 57.3351 17.3837 58.7925 20.9022C60.2499 24.4206 61 28.1917 61 32C61 35.8083 60.2499 39.5794 58.7925 43.0978C57.3351 46.6163 55.199 49.8132 52.5061 52.5061C49.8132 55.199 46.6163 57.3351 43.0978 58.7925C39.5794 60.2499 35.8083 61 32 61C28.1917 61 24.4206 60.2499 20.9022 58.7925C17.3837 57.3351 14.1868 55.199 11.4939 52.5061C8.801 49.8132 6.66487 46.6163 5.20749 43.0978C3.7501 39.5794 3 35.8083 3 32C3 28.1917 3.75011 24.4206 5.2075 20.9022C6.66489 17.3837 8.80101 14.1868 11.4939 11.4939C14.1868 8.80099 17.3838 6.66487 20.9022 5.20749C24.4206 3.7501 28.1917 3 32 3L32 3Z"
                        stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"></path>
                    <path
                        d="M32 3C36.5778 3 41.0906 4.08374 45.1692 6.16256C49.2477 8.24138 52.7762 11.2562 55.466 14.9605C58.1558 18.6647 59.9304 22.9531 60.6448 27.4748C61.3591 31.9965 60.9928 36.6232 59.5759 40.9762"
                        stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-900">
                    </path>
                </svg>
            </div>
        );
    }

    return (
        <div className="space-y-6 md:space-y-8 animate-in fade-in duration-500 pb-10">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                <h1 className="text-2xl md:text-3xl font-black text-slate-900">Аналітика</h1>
                <div className="flex bg-gray-200/50 p-1 rounded-xl shadow-inner overflow-x-auto hide-scrollbar w-full xl:w-auto">
                    {periods.map((p) => (
                        <button
                            key={p.id}
                            onClick={() => setPeriod(p.id)}
                            className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all whitespace-nowrap ${period === p.id
                                    ? "bg-white text-blue-600 shadow-sm"
                                    : "text-gray-500 hover:text-gray-700"
                                }`}
                        >
                            {p.label}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 relative">
                <div className="bg-white p-5 md:p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between gap-4 transition-all hover:shadow-md">
                    <div className="font-bold text-gray-900 border-b pb-2">
                        Загальний дохід
                    </div>
                    <div className="text-2xl md:text-3xl font-black text-slate-900 truncate">
                        {formatPrice(data.revenue)} ₴
                    </div>
                </div>

                <div className="bg-white p-5 md:p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between gap-4 transition-all hover:shadow-md">
                    <div className="font-bold text-gray-900 border-b pb-2">
                        Замовлень
                    </div>
                    <div className="text-2xl md:text-3xl font-black text-slate-900">
                        {data.sales}
                    </div>
                </div>

                <div className="bg-white p-5 md:p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between gap-4 transition-all hover:shadow-md">
                    <div className="font-bold text-gray-900 border-b pb-2">
                        Товарів у каталозі
                    </div>
                    <div className="text-2xl md:text-3xl font-black text-slate-900">
                        {data.products}
                    </div>
                </div>
            </div>

            <div className="bg-white p-5 md:p-8 rounded-2xl border border-gray-100 shadow-sm relative">
                <h3 className="font-bold text-gray-900 border-b pb-2">Динаміка продажів</h3>

                <div className="h-[300px] md:h-[400px] w-full -ml-4 md:ml-0 pt-4">
                    <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
                        <ComposedChart data={chartData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                            <XAxis
                                dataKey="name"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 12, fill: 'gray-500' }}
                                dy={10}
                            />
                            <YAxis
                                yAxisId="left"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 12, fill: 'gray-500' }}
                                tickFormatter={(value) => `${value >= 1000 ? value / 1000 + "тис." : value}`}
                                width={45}
                            />
                            <YAxis
                                yAxisId="right"
                                orientation="right"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 12, fill: 'gray-500' }}
                                width={30}
                            />

                            <Tooltip content={<CustomTooltip />} />
                            <Legend wrapperStyle={{ paddingTop: '20px' }} />

                            <Bar
                                yAxisId="right"
                                dataKey="sales"
                                name="Замовлень (шт)"
                                fill="#9d9ea1"
                                radius={[4, 4, 0, 0]}
                                maxBarSize={40}
                            />

                            <Line
                                yAxisId="left"
                                type="monotone"
                                dataKey="revenue"
                                name="Дохід"
                                stroke="#2563eb"
                                strokeWidth={3}
                                dot={{ r: 4, strokeWidth: 2, fill: '#fff' }}
                                activeDot={{ r: 6, fill: '#2563eb', stroke: '#fff' }}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}