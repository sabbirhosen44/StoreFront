import { fetchProductById, fetchRelatedProducts } from "@/lib/api";
import ProductDetailsClient from "./ProductDetailsClient";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ProductDetailsPage({ params }: PageProps) {
  const resolvedParams = await params;
  const product = await fetchProductById(resolvedParams.id);
  const relatedProducts = await fetchRelatedProducts(
    product.id,
    product.category.slug
  );

  return (
    <ProductDetailsClient product={product} relatedProducts={relatedProducts} />
  );
}
