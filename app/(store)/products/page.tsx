import { fetchCategories, fetchProducts } from "@/lib/api";
import FilterBar from "@/components/products/FilterBar";
import ProductGrid from "@/components/products/ProductGrid";
import ProductPagination from "@/components/products/ProductPagination";

interface PageProps {
  searchParams: Promise<{
    title?: string;
    price_min?: string;
    price_max?: string;
    categoryId?: string;
    category?: string;
    sort?: string;
    page?: string;
    view?: "grid" | "list";
  }>;
}

const ITEMS_PER_PAGE = 16;

export default async function ProductsPage({ searchParams }: PageProps) {
  const resolvedParams = await searchParams;
  const currentPage = Math.max(Number(resolvedParams.page) || 1, 1);
  const viewMode = resolvedParams.view || "grid";
  const searchTerm = resolvedParams.title?.trim() || "";
  const priceMin = resolvedParams.price_min
    ? Number(resolvedParams.price_min)
    : undefined;
  const priceMax = resolvedParams.price_max
    ? Number(resolvedParams.price_max)
    : undefined;

  const categories = await fetchCategories(3600).catch(() => []);

  // Support both ?category=slug (from CategorySlider) and ?categoryId=id (from FilterBar)
  let selectedCategorySlug = resolvedParams.category || "";
  if (!selectedCategorySlug && resolvedParams.categoryId) {
    const matched = categories.find(
      (c) =>
        String(c.id) === resolvedParams.categoryId ||
        c.slug === resolvedParams.categoryId
    );
    selectedCategorySlug = matched?.slug || resolvedParams.categoryId;
  }

  const { products: fetchedProducts } = await fetchProducts({
    limit: 0,
    skip: 0,
    categorySlug: selectedCategorySlug || undefined,
    search: !selectedCategorySlug && searchTerm ? searchTerm : undefined,
    revalidate: false,
  });

  let filteredProducts = fetchedProducts;

  if (selectedCategorySlug && searchTerm) {
    const q = searchTerm.toLowerCase();
    filteredProducts = filteredProducts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }

  if (priceMin !== undefined && !Number.isNaN(priceMin)) {
    filteredProducts = filteredProducts.filter((p) => p.price >= priceMin);
  }

  if (priceMax !== undefined && !Number.isNaN(priceMax)) {
    filteredProducts = filteredProducts.filter((p) => p.price <= priceMax);
  }

  if (resolvedParams.sort === "price-asc") {
    filteredProducts = [...filteredProducts].sort((a, b) => a.price - b.price);
  } else if (resolvedParams.sort === "price-desc") {
    filteredProducts = [...filteredProducts].sort((a, b) => b.price - a.price);
  }

  const totalResults = filteredProducts.length;
  const totalPages = Math.max(Math.ceil(totalResults / ITEMS_PER_PAGE), 1);
  const safePage = Math.min(currentPage, totalPages);
  const offset = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedProducts = filteredProducts.slice(
    offset,
    offset + ITEMS_PER_PAGE
  );

  return (
    <div className="w-full min-h-screen bg-background">
      {/* Products Hero Banner */}
      <div className="relative w-full h-[300px] flex flex-col items-center justify-center bg-[url('/images/products-bg.jpg')] bg-cover bg-center">
        <div className="absolute inset-0 bg-background/10 backdrop-blur-[2px]" />
        <div className="relative z-10 text-center flex flex-col items-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground font-heading mb-2">
            Products
          </h1>
          <div className="flex items-center gap-2 text-sm md:text-base text-foreground/80 font-medium">
            <span className="font-bold text-foreground">Home</span>
            <span className="text-xs">&gt;</span>
            <span className="font-light">Products</span>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <FilterBar
        categories={categories}
        totalResults={totalResults}
        startOffset={paginatedProducts.length === 0 ? 0 : offset + 1}
        endOffset={offset + paginatedProducts.length}
      />

      {/* Product Grid */}
      <div className="container-center py-16 px-8">
        <ProductGrid products={paginatedProducts} viewMode={viewMode} />

        {totalPages > 1 && (
          <div className="mt-16 flex justify-center">
            <ProductPagination
              totalPages={totalPages}
              currentPage={safePage}
            />
          </div>
        )}
      </div>
    </div>
  );
}
