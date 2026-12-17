"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "../components/LanguageProvider";

export default function WishlistPage() {
  const { t } = useLanguage();
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        "https://quicksy-5xdh.onrender.com/api/v1/wishlist",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();

      if (res.ok) {
        setWishlist(data);
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const removeWishlist = async (productId: number) => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `https://quicksy-5xdh.onrender.com/api/v1/wishlist/${productId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();

      if (res.ok) {
        alert(t("wishlist.removed"));
        fetchWishlist();
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error(error);
      alert(t("wishlist.serverError"));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        {t("wishlist.loading")}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <h1 className="text-3xl md:text-4xl font-bold text-center mb-8">
        {t("wishlist.title")}
      </h1>

      {wishlist.length === 0 ? (
        <div className="text-center text-xl">{t("wishlist.empty")}</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {wishlist.map((item, index) => (
            <div
              key={item.id || item.Product?.id || index}
              className="bg-white rounded-xl shadow p-4"
            >
              {item.Product?.image && (
                <img
                  src={item.Product.image}
                  alt={item.Product?.name}
                  className="w-full h-48 object-cover rounded-lg mb-4"
                />
              )}

              <h2 className="text-xl font-bold">{item.Product?.name}</h2>

              <p className="text-gray-600">{item.Product?.description}</p>

              <p className="text-2xl font-bold mt-4">
                ₹{Number(item.Product?.mrpPrice ?? item.Product?.price ?? 0)}
              </p>

              <button
                onClick={() => removeWishlist(item.Product.id)}
                className="mt-4 bg-red-600 text-white w-full py-2 rounded-lg"
              >
                {t("wishlist.remove")}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}