"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "../../components/LanguageProvider";

function WriteReviewForm() {
  const { t } = useLanguage();
  const params = useSearchParams();

  const productId = params.get("productId");
  const productName = params.get("productName") || t("review.product");

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const submitReview = async () => {
    if (rating < 1 || rating > 5) return alert(t("review.ratingError"));

    setLoading(true);
    const token = localStorage.getItem("token");

    try {
      const res = await fetch("https://quicksy-5xdh.onrender.com/api/v1/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId, rating, comment }),
      });

      const data = await res.json();

      if (res.ok) {
        alert(t("review.success"));
        window.location.href = `/product/${productId}`;
      } else {
        alert(data.message || t("review.failed"));
      }
    } catch (error) {
      console.error(error);
      alert(t("review.serverError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-md">
        <h1 className="text-2xl font-bold mb-2 text-center">
          {t("review.title")}
        </h1>
        <p className="text-center text-gray-600 mb-6">
          {t("review.for")}:{" "}
          <span className="font-bold text-black">{productName}</span>
        </p>

        <div className="flex justify-center gap-2 mb-6">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => setRating(star)}
              className={`text-4xl transition ${
                rating >= star ? "text-yellow-400" : "text-gray-300"
              }`}
            >
              ★
            </button>
          ))}
        </div>

        <textarea
          placeholder={t("review.placeholder")}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={4}
          className="w-full border p-3 rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
          required
        />

        <button
          onClick={submitReview}
          disabled={loading || !comment.trim()}
          className={`w-full py-3 rounded-lg text-white font-bold ${
            loading || !comment.trim()
              ? "bg-gray-400"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {loading ? t("review.submitting") : t("review.submit")}
        </button>
      </div>
    </div>
  );
}

export default function WriteReviewPage() {
  const { t } = useLanguage();

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          {t("common.loading")}
        </div>
      }
    >
      <WriteReviewForm />
    </Suspense>
  );
}