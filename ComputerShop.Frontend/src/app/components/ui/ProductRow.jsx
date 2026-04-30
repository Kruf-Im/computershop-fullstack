import React, { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "./ProductCard";

export function ProductRow({ title, products }) {
    const scrollContainerRef = useRef(null);

    const scroll = (direction) => {
        if (scrollContainerRef.current) {
            const container = scrollContainerRef.current;
            
            const scrollAmount = window.innerWidth < 768 
                ? container.clientWidth * 0.8
                : 304 * 2;

            const newScrollPosition =
                container.scrollLeft +
                (direction === "left" ? -scrollAmount : scrollAmount);

            container.scrollTo({
                left: newScrollPosition,
                behavior: "smooth",
            });
        }
    };

    if (!products || products.length === 0) return null;

    return (
        <section className="py-8 bg-transparent">
            <div className="container mx-auto px-4">
                <div className="flex items-center justify-between mb-4 md:mb-6">
                    <h2 className="text-xl md:text-2xl font-bold text-slate-900">{title}</h2>

                    <div className="flex gap-2">
                        <button
                            onClick={() => scroll("left")}
                            className="p-1.5 md:p-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all shadow-sm active:scale-95 cursor-pointer bg-white"
                            aria-label="Scroll left"
                        >
                            <ChevronLeft className="size-5 text-gray-900" strokeWidth={2.5} />
                        </button>

                        <button
                            onClick={() => scroll("right")}
                            className="p-1.5 md:p-2 border border-gray-200 rounded-xl hover:bg-gray-50 transition-all shadow-sm active:scale-95 cursor-pointer bg-white"
                            aria-label="Scroll right"
                        >
                            <ChevronRight className="size-5 text-gray-900" strokeWidth={2.5} />
                        </button>
                    </div>
                </div>
                <div
                    ref={scrollContainerRef}
                    className="flex gap-4 md:gap-6 overflow-x-auto scroll-smooth pb-4 no-scrollbar snap-x md:snap-none"
                    style={{
                        scrollbarWidth: "none",
                        msOverflowStyle: "none",
                        WebkitOverflowScrolling: "touch"
                    }}
                >
                    {products.map((product) => (
                        <div key={product.id} className="flex-shrink-0 w-[200px] sm:w-[240px] md:w-[280px] snap-start">
                            <ProductCard product={product} />
                        </div>
                    ))}
                </div>
            </div>

            <style dangerouslySetInnerHTML={{
                __html: `
                .no-scrollbar::-webkit-scrollbar {
                    display: none;
                }
            `}} />
        </section>
    );
}