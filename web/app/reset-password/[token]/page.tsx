"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useLanguage } from "../../components/LanguageProvider";

export default function ResetPasswordPage() {
  const { t } = useLanguage();
  const params = useParams();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch(
        `https://quicksy-5xdh.onrender.com/api/v1/auth/reset-password/${params.token}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password }),
        }
      );

      const data = await res.json();
      if (res.ok) {
        alert(t("reset.successAlert"));
        router.push("/login");
      } else {
        setMessage(`❌ ${data.message || t("reset.invalidOrExpired")}`);
      }
    } catch (error) {
      setMessage(t("reset.serverError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-md w-full max-w-[400px]">
        <h1 className="text-2xl font-bold mb-6 text-center">{t("reset.title")}</h1>

        <input
          type="password"
          placeholder={t("reset.passwordPlaceholder")}
          className="w-full border p-3 rounded mb-4"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={6}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-green-600 text-white p-3 rounded hover:bg-green-700 transition"
        >
          {loading ? t("reset.resetting") : t("reset.button")}
        </button>

        {message && (
          <p className="mt-4 text-center text-red-600 font-semibold">{message}</p>
        )}
      </form>
    </div>
  );
}