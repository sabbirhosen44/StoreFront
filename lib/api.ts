import { API_BASE_URL } from "@/lib/constants";
import { User } from "@/types/auth";
import { Category } from "@/types/category";
import { Product, ProductsCategory } from "@/types/product";

const FALLBACK_PRODUCT_IMAGE =
  "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=736&auto=format&fit=crop";

const FALLBACK_CATEGORY_IMAGE =
  "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=800&auto=format&fit=crop";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatCategoryName(slug: string): string {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function cleanImageUrl(url?: string): string {
  if (!url || typeof url !== "string") return "";
  const cleaned = url.replace(/[\[\]"]/g, "").trim();
  return cleaned.startsWith("http") ? cleaned : "";
}

/**
 * Generates a deterministic positive integer ID from a category slug so
 * numeric categoryId filters and React keys stay consistent.
 */
function stableCategoryId(slug: string): number {
  let hash = 0;
  for (let i = 0; i < slug.length; i++) {
    hash = (hash * 31 + slug.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) || 1;
}

export function normalizeProduct(raw: any): Product {
  const rawImages = Array.isArray(raw?.images) ? raw.images : [];
  const cleanedImages = rawImages
    .map((img: string) => cleanImageUrl(img))
    .filter(Boolean);

  const thumb = cleanImageUrl(raw?.thumbnail);
  const images =
    cleanedImages.length > 0
      ? cleanedImages
      : thumb
        ? [thumb]
        : [FALLBACK_PRODUCT_IMAGE];

  let category: Product["category"];
  if (raw?.category && typeof raw.category === "object") {
    category = {
      id: Number(raw.category.id) || 1,
      name: String(raw.category.name || "General"),
      slug: String(raw.category.slug || slugify(raw.category.name || "general")),
      image: cleanImageUrl(raw.category.image) || images[0],
    };
  } else {
    const slug = String(raw?.category || "general");
    category = {
      id: stableCategoryId(slug),
      name: formatCategoryName(slug),
      slug,
      image: thumb || images[0],
    };
  }

  return {
    id: Number(raw?.id) || 0,
    title: String(raw?.title || "Untitled Product"),
    slug: String(raw?.slug || slugify(raw?.title || String(raw?.id || "product"))),
    price: Number(raw?.price) || 0,
    description: String(raw?.description || ""),
    category,
    images,
  };
}

export function normalizeUser(raw: any): User {
  const fullName =
    raw?.name ||
    [raw?.firstName, raw?.lastName].filter(Boolean).join(" ").trim() ||
    raw?.username ||
    "User";

  return {
    id: Number(raw?.id) || 0,
    email: String(raw?.email || ""),
    name: fullName,
    role: raw?.role === "admin" ? "admin" : "customer",
    avatar: cleanImageUrl(raw?.avatar || raw?.image) || "https://picsum.photos/200",
  };
}

export async function fetchProducts(options?: {
  limit?: number;
  skip?: number;
  search?: string;
  categorySlug?: string;
  revalidate?: number | false;
}): Promise<{ products: Product[]; total: number }> {
  const limit = options?.limit ?? 30;
  const skip = options?.skip ?? 0;

  let endpoint = `${API_BASE_URL}/products?limit=${limit}&skip=${skip}`;
  if (options?.categorySlug) {
    endpoint = `${API_BASE_URL}/products/category/${encodeURIComponent(
      options.categorySlug
    )}?limit=${limit}&skip=${skip}`;
  } else if (options?.search) {
    endpoint = `${API_BASE_URL}/products/search?q=${encodeURIComponent(
      options.search
    )}&limit=${limit}&skip=${skip}`;
  }

  const fetchOptions: RequestInit & { next?: { revalidate: number } } =
    options?.revalidate === false
      ? { cache: "no-store" }
      : { next: { revalidate: options?.revalidate ?? 60 } };

  const res = await fetch(endpoint, fetchOptions);
  if (!res.ok) {
    throw new Error(`Failed to fetch products (${res.status})`);
  }

  const data = await res.json();
  const list = Array.isArray(data) ? data : data?.products ?? [];
  const total = typeof data?.total === "number" ? data.total : list.length;

  return {
    products: list.map(normalizeProduct),
    total,
  };
}

export async function fetchProductById(id: string | number): Promise<Product> {
  const res = await fetch(`${API_BASE_URL}/products/${id}`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error("Product not found");
  }
  const data = await res.json();
  return normalizeProduct(data);
}

export async function fetchRelatedProducts(
  productId: number,
  categorySlug: string
): Promise<Product[]> {
  try {
    const { products } = await fetchProducts({
      categorySlug,
      limit: 5,
      skip: 0,
      revalidate: false,
    });
    return products.filter((p) => p.id !== productId).slice(0, 4);
  } catch {
    return [];
  }
}

export async function fetchCategories(
  revalidate: number | false = 3600
): Promise<Category[]> {
  const fetchOptions: RequestInit & { next?: { revalidate: number } } =
    revalidate === false
      ? { cache: "no-store" }
      : { next: { revalidate } };

  const [catRes, thumbRes] = await Promise.all([
    fetch(`${API_BASE_URL}/products/categories`, fetchOptions),
    fetch(
      `${API_BASE_URL}/products?limit=0&select=id,category,thumbnail`,
      fetchOptions
    ).catch(() => null),
  ]);

  if (!catRes.ok) {
    throw new Error("Failed to fetch categories from API");
  }

  const rawCategories = await catRes.json();
  const categoryImageMap = new Map<string, string>();

  if (thumbRes && thumbRes.ok) {
    const thumbData = await thumbRes.json();
    const items = Array.isArray(thumbData?.products) ? thumbData.products : [];
    for (const item of items) {
      if (item?.category && !categoryImageMap.has(item.category)) {
        const img = cleanImageUrl(item.thumbnail);
        if (img) categoryImageMap.set(item.category, img);
      }
    }
  }

  const now = new Date().toISOString();
  const list = Array.isArray(rawCategories) ? rawCategories : [];

  return list.map((cat: any, index: number): ProductsCategory => {
    if (typeof cat === "string") {
      return {
        id: index + 1,
        name: formatCategoryName(cat),
        slug: cat,
        image: categoryImageMap.get(cat) || FALLBACK_CATEGORY_IMAGE,
        creationAt: now,
        updatedAt: now,
      };
    }

    const slug = String(cat.slug || slugify(cat.name || `cat-${index + 1}`));
    return {
      id: Number(cat.id) || index + 1,
      name: String(cat.name || formatCategoryName(slug)),
      slug,
      image:
        cleanImageUrl(cat.image) ||
        categoryImageMap.get(slug) ||
        FALLBACK_CATEGORY_IMAGE,
      creationAt: cat.creationAt || now,
      updatedAt: cat.updatedAt || now,
    };
  });
}
