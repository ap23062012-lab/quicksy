"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "../components/LanguageProvider";

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  mrpPrice?: number;
  image: string;
  category: string;
  stock: number;
  sold: number;
  exchangeAvailable: boolean;
}

export default function MyProductsPage() {
  const { t } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        "https://quicksy-5xdh.onrender.com/api/v1/products/my-products",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();

      if (res.ok) {
        setProducts(data);
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error(error);
      alert(t("myProducts.serverError"));
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = async (id: number) => {
    const confirmDelete = confirm(t("myProducts.deleteConfirm"));
    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `https://quicksy-5xdh.onrender.com/api/v1/products/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();

      if (res.ok) {
        alert(t("myProducts.deleted"));
        fetchProducts();
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error(error);
      alert(t("myProducts.serverError"));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        {t("myProducts.loading")}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <h1 className="text-3xl md:text-4xl font-bold text-center mb-8">
        {t("myProducts.title")}
      </h1>

      {products.length === 0 ? (
        <div className="text-center">{t("myProducts.empty")}</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-xl shadow-md p-4">
              {product.image && (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
              )}

              <h2 className="text-xl font-bold">{product.name}</h2>

              <p className="text-gray-600 mt-2">{product.description}</p>

              <p className="text-2xl font-bold mt-4">
                ₹{Number(product.mrpPrice ?? product.price)}
              </p>

              <div className="mt-3 space-y-2">
                <p>
                  {t("myProducts.stock")}
                  <span className="font-bold ml-2">{product.stock}</span>
                </p>

                <p>
                  {t("myProducts.sold")}
                  <span className="font-bold ml-2">{product.sold}</span>
                </p>

                <p>
                  {t("myProducts.exchange")}
                  <span className="font-bold ml-2">
                    {product.exchangeAvailable
                      ? t("myProducts.available")
                      : t("myProducts.notAvailable")}
                  </span>
                </p>

                {product.stock === 0 ? (
                  <p className="text-red-600 font-bold">
                    {t("myProducts.outOfStock")}
                  </p>
                ) : product.stock <= 5 ? (
                  <p className="text-orange-600 font-bold">
                    {t("myProducts.lowStock")}
                  </p>
                ) : (
                  <p className="text-green-600 font-bold">
                    {t("myProducts.inStock")}
                  </p>
                )}
              </div>

              <div className="flex gap-2 mt-4">
                <a href={`/edit-product/${product.id}`} className="w-1/2">
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-lg w-full">
                    {t("myProducts.edit")}
                  </button>
                </a>

                <button
                  onClick={() => deleteProduct(product.id)}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg w-1/2"
                >
                  {t("myProducts.delete")}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}