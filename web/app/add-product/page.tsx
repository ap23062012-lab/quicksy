"use client";

import { useState } from "react";
import { useLanguage } from "../components/LanguageProvider";

export default function AddProductPage() {
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [image, setImage] = useState("");
  const [stock, setStock] = useState(1);
  const [exchangeAvailable, setExchangeAvailable] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    const res = await fetch(
      "https://quicksy-5xdh.onrender.com/api/v1/products",
      {
        method: "POST",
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

    if (res.ok) {
      alert(t("addProduct.added"));

      setName("");
      setDescription("");
      setPrice("");
      setCategory("");
      setImage("");
      setStock(1);
      setExchangeAvailable(true);
    } else {
      const data = await res.json();
      alert(data.message || t("addProduct.failed"));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-8 rounded-xl shadow-md w-full max-w-[420px]"
      >
        <h1 className="text-3xl font-bold mb-6">{t("addProduct.title")}</h1>

        <input
          type="text"
          placeholder={t("addProduct.name")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border p-3 w-full mb-4 rounded"
          required
        />

        <textarea
          placeholder={t("addProduct.description")}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="border p-3 w-full mb-4 rounded"
          required
        />

        <input
          type="number"
          placeholder={t("addProduct.price")}
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          className="border p-3 w-full mb-4 rounded"
          required
        />

        <input
          type="number"
          placeholder={t("addProduct.stock")}
          value={stock}
          onChange={(e) => setStock(Number(e.target.value))}
          className="border p-3 w-full mb-4 rounded"
          min={0}
          required
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border p-3 w-full mb-4 rounded"
          required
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

        <button
          type="submit"
          className="bg-black text-white w-full py-3 rounded-lg"
        >
          {t("addProduct.add")}
        </button>
      </form>
    </div>
  );
}