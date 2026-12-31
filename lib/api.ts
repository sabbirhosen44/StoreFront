import { API_BASE_URL } from "@/lib/constants";
import { FALLBACK_CATEGORIES, FALLBACK_PRODUCTS } from "@/lib/fallback-data";
import { User } from "@/types/auth";
import { Category } from "@/types/category";
import { Product, ProductsCategory } from "@/types/product";

const FAKESTORE_API_URL = "https://fakestoreapi.com";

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
      : cleanImageUrl(raw?.image)
        ? [cleanImageUrl(raw?.image)]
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

  const baseHeaders = {
    Accept: "application/json",
    "User-Agent": "StoreFront-NextApp/1.0",
  };

  const fetchOptions: RequestInit & { next?: { revalidate: number } } =
    options?.revalidate === false
      ? { cache: "no-store", headers: baseHeaders }
      : { next: { revalidate: options?.revalidate ?? 60 }, headers: baseHeaders };

  try {
    const res = await fetch(endpoint, fetchOptions);
    if (!res.ok) {
      throw new Error(`Failed to fetch products (${res.status})`);
    }

    const data = await res.json();
    const list = Array.isArray(data) ? data : data?.products ?? [];
    const total = typeof data?.total === "number" ? data.total : list.length;

    if (list.length > 0) {
      return {
        products: list.map(normalizeProduct),
        total,
      };
    }
  } catch (primaryErr) {
    console.error("Primary API (DummyJSON) failed, trying FakeStoreAPI:", primaryErr);
  }

  // Secondary fallback: FakeStoreAPI
  try {
    const fakeRes = await fetch(`${FAKESTORE_API_URL}/products`, {
      cache: "no-store",
      headers: baseHeaders,
    });
    if (fakeRes.ok) {
      const fakeData = await fakeRes.json();
      if (Array.isArray(fakeData) && fakeData.length > 0) {
        let normalized = fakeData.map(normalizeProduct);
        if (options?.categorySlug) {
          normalized = normalized.filter(
            (p) => p.category.slug === options.categorySlug
          );
        }
        if (options?.search) {
          const q = options.search.toLowerCase();
          normalized = normalized.filter(
            (p) =>
              p.title.toLowerCase().includes(q) ||
              p.description.toLowerCase().includes(q)
          );
        }
        const total = normalized.length;
        const sliced =
          limit > 0 ? normalized.slice(skip, skip + limit) : normalized;
        return { products: sliced, total };
      }
    }
  } catch (secondaryErr) {
    console.error("Secondary API (FakeStoreAPI) failed, using local fallback:", secondaryErr);
  }

  // Tertiary fallback: built-in catalog so storefront never breaks
  let fallback = [...FALLBACK_PRODUCTS];
  if (options?.categorySlug) {
    fallback = fallback.filter((p) => p.category.slug === options.categorySlug);
  }
  if (options?.search) {
    const q = options.search.toLowerCase();
    fallback = fallback.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }
  return {
    products: limit > 0 ? fallback.slice(skip, skip + limit) : fallback,
    total: fallback.length,
  };
}

export async function fetchProductById(id: string | number): Promise<Product> {
  const headers = {
    Accept: "application/json",
    "User-Agent": "StoreFront-NextApp/1.0",
  };
  try {
    const res = await fetch(`${API_BASE_URL}/products/${id}`, {
      cache: "no-store",
      headers,
    });
    if (res.ok) {
      const data = await res.json();
      return normalizeProduct(data);
    }
  } catch {
    // fall through
  }

  try {
    const res = await fetch(`${FAKESTORE_API_URL}/products/${id}`, {
      cache: "no-store",
      headers,
    });
    if (res.ok) {
      const data = await res.json();
      return normalizeProduct(data);
    }
  } catch {
    // fall through
  }

  const localMatch = FALLBACK_PRODUCTS.find((p) => String(p.id) === String(id));
  if (localMatch) return localMatch;
  throw new Error("Product not found");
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
  const headers = {
    Accept: "application/json",
    "User-Agent": "StoreFront-NextApp/1.0",
  };
  const fetchOptions: RequestInit & { next?: { revalidate: number } } =
    revalidate === false
      ? { cache: "no-store", headers }
      : { next: { revalidate }, headers };

  try {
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

    if (list.length > 0) {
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
  } catch (err) {
    console.error("Categories API failed, using fallback:", err);
  }

  return FALLBACK_CATEGORIES;
}
