import { ProductCard } from "./ProductCard";

export function ProductGrid({ title, products }) {
    if (!products || products.length === 0)
        return null;

    return (
        <section className="py-6 md:py-8 bg-white">
            <div className="container mx-auto px-3 md:px-4">

                <div className="mb-4 md:mb-8">
                    <h2 className="text-xl md:text-2xl font-bold text-slate-900">{title}</h2>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-6">
                    {products.map((product) => (
                        <div key={product.id} className="flex h-full w-full">
                            <ProductCard product={product} />
                        </div>
                    ))}
                </div>

            </div>
        </section>
    );
}