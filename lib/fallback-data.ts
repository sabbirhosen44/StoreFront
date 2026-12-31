import { Category } from "@/types/category";
import { Product } from "@/types/product";

const NOW = "2026-01-01T00:00:00.000Z";

export const FALLBACK_CATEGORIES: Category[] = [
  {
    id: 1,
    name: "Furniture",
    slug: "furniture",
    image:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=800&auto=format&fit=crop",
    creationAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 2,
    name: "Home Decoration",
    slug: "home-decoration",
    image:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=800&auto=format&fit=crop",
    creationAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 3,
    name: "Kitchen Accessories",
    slug: "kitchen-accessories",
    image:
      "https://images.unsplash.com/photo-1556911220-bff31c812dba?q=80&w=800&auto=format&fit=crop",
    creationAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 4,
    name: "Mens Shirts",
    slug: "mens-shirts",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800&auto=format&fit=crop",
    creationAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 5,
    name: "Womens Bags",
    slug: "womens-bags",
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?q=80&w=800&auto=format&fit=crop",
    creationAt: NOW,
    updatedAt: NOW,
  },
  {
    id: 6,
    name: "Laptops",
    slug: "laptops",
    image:
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=800&auto=format&fit=crop",
    creationAt: NOW,
    updatedAt: NOW,
  },
];

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 11,
    title: "Annibale Colombo Bed",
    slug: "annibale-colombo-bed",
    price: 1899.99,
    description:
      "The Annibale Colombo Bed is a luxurious and elegant bed frame, crafted with high-quality materials for a comfortable and stylish bedroom.",
    category: {
      id: 1,
      name: "Furniture",
      slug: "furniture",
      image: FALLBACK_CATEGORIES[0].image,
    },
    images: [
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=800&auto=format&fit=crop",
    ],
  },
  {
    id: 12,
    title: "Annibale Colombo Sofa",
    slug: "annibale-colombo-sofa",
    price: 2499.99,
    description:
      "Sophisticated and comfortable seating option featuring exquisite design and premium upholstery for your living room.",
    category: {
      id: 1,
      name: "Furniture",
      slug: "furniture",
      image: FALLBACK_CATEGORIES[0].image,
    },
    images: [
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=800&auto=format&fit=crop",
    ],
  },
  {
    id: 13,
    title: "Bedside Table African Cherry",
    slug: "bedside-table-african-cherry",
    price: 299.99,
    description:
      "Stylish and functional addition to your bedroom, providing convenient storage space and a touch of elegance.",
    category: {
      id: 1,
      name: "Furniture",
      slug: "furniture",
      image: FALLBACK_CATEGORIES[0].image,
    },
    images: [
      "https://images.unsplash.com/photo-1538688525198-9b88f6f53126?q=80&w=800&auto=format&fit=crop",
    ],
  },
  {
    id: 14,
    title: "Knoll Saarinen Conference Chair",
    slug: "knoll-saarinen-conference-chair",
    price: 499.99,
    description:
      "Modern and ergonomic chair, perfect for your office or conference room with timeless mid-century design.",
    category: {
      id: 1,
      name: "Furniture",
      slug: "furniture",
      image: FALLBACK_CATEGORIES[0].image,
    },
    images: [
      "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?q=80&w=800&auto=format&fit=crop",
    ],
  },
  {
    id: 43,
    title: "Decoration Swing",
    slug: "decoration-swing",
    price: 59.99,
    description:
      "Charming and rustic hanging accent that adds warmth and character to any living space.",
    category: {
      id: 2,
      name: "Home Decoration",
      slug: "home-decoration",
      image: FALLBACK_CATEGORIES[1].image,
    },
    images: [
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=800&auto=format&fit=crop",
    ],
  },
  {
    id: 44,
    title: "Family Tree Photo Frame",
    slug: "family-tree-photo-frame",
    price: 29.99,
    description:
      "Minimalist wooden photo frame crafted to showcase cherished memories in any modern interior.",
    category: {
      id: 2,
      name: "Home Decoration",
      slug: "home-decoration",
      image: FALLBACK_CATEGORIES[1].image,
    },
    images: [
      "https://images.unsplash.com/photo-1513519245088-029295015038?q=80&w=800&auto=format&fit=crop",
    ],
  },
  {
    id: 48,
    title: "Bamboo Spatula Set",
    slug: "bamboo-spatula-set",
    price: 19.99,
    description:
      "Eco-friendly bamboo kitchen utensils designed for everyday cooking without scratching cookware.",
    category: {
      id: 3,
      name: "Kitchen Accessories",
      slug: "kitchen-accessories",
      image: FALLBACK_CATEGORIES[2].image,
    },
    images: [
      "https://images.unsplash.com/photo-1556911220-bff31c812dba?q=80&w=800&auto=format&fit=crop",
    ],
  },
  {
    id: 78,
    title: "Apple MacBook Pro 14",
    slug: "apple-macbook-pro-14",
    price: 1999.99,
    description:
      "High-performance laptop with crisp Liquid Retina display and all-day battery life for creative professionals.",
    category: {
      id: 6,
      name: "Laptops",
      slug: "laptops",
      image: FALLBACK_CATEGORIES[5].image,
    },
    images: [
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?q=80&w=800&auto=format&fit=crop",
    ],
  },
];
