"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useLanguage } from "../components/LanguageProvider";

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  mrpPrice?: number;
  sellingPrice?: number;
  image?: string;
  category?: string;
  stock: number;
  sold: number;
  exchangeAvailable: boolean;
  createdAt?: string;
  User?: {
    id?: number;
    name?: string;
    shopName?: string;
    email?: string;
    role?: string;
  };
}

export default function ProductsPage() {
  const { t } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (search.trim() === "") fetchProducts();
    else searchProducts(search);
  }, [search]);

  const fetchProducts = async () => {
    try {
      const res = await fetch("https://quicksy-5xdh.onrender.com/api/v1/products");
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
  };

  const searchProducts = async (query: string) => {
    try {
      const res = await fetch(
        `https://quicksy-5xdh.onrender.com/api/v1/products/search?query=${encodeURIComponent(query)}`
      );
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
  };

  const addToCart = async (productId: number) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("https://quicksy-5xdh.onrender.com/api/v1/cart", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId }),
      });
      const data = await res.json();
      if (res.ok) alert(t("products.addedToCart"));
      else alert(data.message || t("common.error"));
    } catch (e) {
      alert(t("common.error"));
    }
  };

  const buyNow = (productId: number) => {
    localStorage.setItem("buyNowProductId", productId.toString());
    window.location.href = "/checkout";
  };

  const addToWishlist = async (productId: number) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return alert(t("products.loginFirst"));
      const res = await fetch(
        "https://quicksy-5xdh.onrender.com/api/v1/wishlist",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ productId }),
        }
      );
      const data = await res.json();
      if (res.ok) alert(t("products.wishlistAdded"));
      else alert(data.message);
    } catch (e) {
      alert(t("common.error"));
    }
  };

  const categories = useMemo(() => {
    const unique = [
      ...new Set(products.map((p) => p.category).filter(Boolean)),
    ] as string[];
    return ["All", ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result =
      selectedCategory === "All"
        ? [...products]
        : products.filter((p) => p.category === selectedCategory);

    switch (sortBy) {
      case "low-high":
        result.sort(
          (a, b) => (a.mrpPrice ?? a.price) - (b.mrpPrice ?? b.price)
        );
        break;
      case "high-low":
        result.sort(
          (a, b) => (b.mrpPrice ?? b.price) - (a.mrpPrice ?? a.price)
        );
        break;
      case "oldest":
        result.sort(
          (a, b) =>
            new Date(a.createdAt || "").getTime() -
            new Date(b.createdAt || "").getTime()
        );
        break;
      default:
        result.sort(
          (a, b) =>
            new Date(b.createdAt || "").getTime() -
            new Date(a.createdAt || "").getTime()
        );
    }

    return result;
  }, [products, selectedCategory, sortBy]);

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold text-center mb-8">
          {t("products.title")}
        </h1>

        <div className="max-w-xl mx-auto mb-6">
          <input
            type="text"
            placeholder={t("products.search")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full border p-4 rounded-lg shadow"
          />
        </div>

        <div className="flex justify-center mb-6">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="border p-3 rounded-lg shadow"
          >
            <option value="newest">{t("products.sortNewest")}</option>
            <option value="oldest">{t("products.sortOldest")}</option>
            <option value="low-high">{t("products.sortLowHigh")}</option>
            <option value="high-low">{t("products.sortHighLow")}</option>
          </select>
        </div>

        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-5 py-2 rounded-full ${
                selectedCategory === category
                  ? "bg-blue-600 text-white"
                  : "bg-white border"
              }`}
            >
              {category === "All" ? t("products.all") : category}
            </button>
          ))}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center text-2xl text-gray-500">
            {t("products.noProducts")}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {filteredProducts.map((product) => {
              const exact = product.mrpPrice ?? product.price;
              return (
                <Link href={`/product/${product.id}`} key={product.id}>
                  <div className="bg-white rounded-xl shadow-md p-4 hover:shadow-xl transition cursor-pointer h-full flex flex-col">
                    {product.image && (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-48 object-cover rounded-lg mb-4"
                      />
                    )}

                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="text-xl font-bold">{product.name}</h2>
                        <p className="text-sm text-blue-600 font-semibold">
                          {product.category || t("products.others")}
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          addToWishlist(product.id);
                        }}
                        className="text-3xl hover:scale-125 transition"
                        title="Add to Wishlist"
                      >
                        ❤️
                      </button>
                    </div>

                    <p className="text-xs text-gray-700 mt-1">
                      {t("products.shop")}:{" "}
                      <span className="font-semibold">
                        {product.User?.shopName ||
                          product.User?.name ||
                          "Quicksy Seller"}
                      </span>
                    </p>

                    <p className="text-gray-600 mt-3 flex-1">
                      {product.description}
                    </p>

                    <p className="text-2xl font-bold mt-4">₹{exact}</p>
                    <p className="text-xs text-gray-500">
                      {t("products.exactMrp")}
                    </p>

                    <div className="mt-3 space-y-1">
                      {product.stock === 0 ? (
                        <p className="text-red-600 font-bold">
                          {t("products.outOfStock")}
                        </p>
                      ) : product.stock <= 5 ? (
                        <p className="text-orange-600 font-bold">
                          {t("products.lowStock").replace(
                            "{n}",
                            String(product.stock)
                          )}
                        </p>
                      ) : (
                        <p className="text-green-600 font-bold">
                          {t("products.inStock")}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-2 mt-5">
                      <button
                        disabled={product.stock === 0}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (product.stock === 0) return;
                          addToCart(product.id);
                        }}
                        className={`w-1/2 px-4 py-2 rounded-lg text-white ${
                          product.stock === 0
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-black hover:bg-gray-800"
                        }`}
                      >
                        {t("products.addToCart")}
                      </button>
                      <button
                        disabled={product.stock === 0}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          if (product.stock === 0) return;
                          buyNow(product.id);
                        }}
                        className={`w-1/2 px-4 py-2 rounded-lg text-white ${
                          product.stock === 0
                            ? "bg-gray-400 cursor-not-allowed"
                            : "bg-green-600 hover:bg-green-700"
                        }`}
                      >
                        {t("products.buyNow")}
                      </button>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}