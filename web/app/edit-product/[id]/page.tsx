"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useLanguage } from "../../components/LanguageProvider";

export default function EditProductPage() {
  const { t } = useLanguage();
  const params = useParams();
  const router = useRouter();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [image, setImage] = useState("");
  const [stock, setStock] = useState(0);
  const [exchangeAvailable, setExchangeAvailable] = useState(true);

  useEffect(() => {
    fetchProduct();
  }, []);

  const fetchProduct = async () => {
    try {
      const res = await fetch(
        `https://quicksy-5xdh.onrender.com/api/v1/products/${params.id}`
      );

      const data = await res.json();

      setName(data.name || "");
      setDescription(data.description || "");
      setPrice(data.mrpPrice ?? (data.price || ""));
      setCategory(data.category || "");
      setImage(data.image || "");
      setStock(data.stock || 0);
      setExchangeAvailable(data.exchangeAvailable);
    } catch (error) {
      console.error(error);
    }
  };

  const updateProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `https://quicksy-5xdh.onrender.com/api/v1/products/${params.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name,
            description,
            price,
            category,
            image,
            stock,
            exchangeAvailable,
          }),
        }
      );

      const data = await res.json();

      if (res.ok) {
        alert(t("editProduct.updated"));
        router.push("/my-products");
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error(error);
      alert(t("editProduct.serverError"));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <form
        onSubmit={updateProduct}
        className="bg-white p-8 rounded-xl shadow-md w-full max-w-[420px]"
      >
        <h1 className="text-3xl font-bold mb-6">{t("editProduct.title")}</h1>

        <input
          className="border p-3 w-full mb-4 rounded"
          placeholder={t("addProduct.name")}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <textarea
          className="border p-3 w-full mb-4 rounded"
          placeholder={t("addProduct.description")}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <input
          className="border p-3 w-full mb-4 rounded"
          placeholder={t("addProduct.price")}
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />

        <input
          className="border p-3 w-full mb-4 rounded"
          placeholder={t("addProduct.stock")}
          type="number"
          value={stock}
          onChange={(e) => setStock(Number(e.target.value))}
        />

        <select
          className="border p-3 w-full mb-4 rounded"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="">{t("addProduct.selectCategory")}</option>
          <option value="Electronics">{t("cat.electronics")}</option>
          <option value="Fashion">{t("cat.fashion")}</option>
          <option value="Home & Kitchen">{t("cat.homeKitchen")}</option>
          <option value="Groceries">{t("cat.groceries")}</option>
          <option value="Books">{t("cat.books")}</option>
          <option value="Sports">{t("cat.sports")}</option>
          <option value="Beauty & Personal Care">{t("cat.beauty")}</option>
          <option value="Toys & Games">{t("cat.toys")}</option>
          <option value="Stationery">{t("cat.stationery")}</option>
          <option value="Health & Wellness">{t("cat.health")}</option>
          <option value="Automotive">{t("cat.automotive")}</option>
          <option value="Pet Supplies">{t("cat.pet")}</option>
          <option value="Jewellery">{t("cat.jewellery")}</option>
          <option value="Furniture">{t("cat.furniture")}</option>
          <option value="Others">{t("cat.others")}</option>
        </select>

        <label className="flex items-center gap-3 mb-4">
          <input
            type="checkbox"
            checked={exchangeAvailable}
            onChange={(e) => setExchangeAvailable(e.target.checked)}
          />
          {t("addProduct.exchangeAvailable")}
        </label>

        <input
          type="file"
          accept="image/*"
          className="border p-3 w-full mb-4 rounded"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;

            const formData = new FormData();
            formData.append("file", file);
            formData.append("upload_preset", "quicksy");

            const res = await fetch(
              "https://api.cloudinary.com/v1_1/emlwwslw/image/upload",
              {
                method: "POST",
                body: formData,
              }
            );

            const data = await res.json();
            setImage(data.secure_url);
            alert(t("addProduct.imageUploaded"));
          }}
        />

        {image && (
          <img
            src={image}
            alt="Preview"
            className="w-40 h-40 object-cover rounded-lg mb-4"
          />
        )}

        <button className="bg-blue-600 text-white py-3 rounded-lg w-full">
          {t("editProduct.update")}
        </button>
      </form>
    </div>
  );
}