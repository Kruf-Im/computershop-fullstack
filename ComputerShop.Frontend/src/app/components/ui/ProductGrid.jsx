import { ProductCard } from "./ProductCard";

export function ProductGrid({title, products}) {
  if (!products || products.length === 0) 
    return null;

  return (
    <section className="py-8 bg-white">
      <div className="container mx-auto px-4">
        
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-slate-900">{title}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {products.map((product) => (
            <div key={product.id} className="flex h-full">
              <ProductCard product={product} />
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}