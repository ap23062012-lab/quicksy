"use client";

import { useState } from "react";
import Link from "next/link";
import { useLanguage } from "../components/LanguageProvider";

export default function ForgotPasswordPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("https://quicksy-5xdh.onrender.com/api/v1/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (res.ok) {
        alert(t("forgot.successAlert"));
        setMessage(t("forgot.successMessage"));
      } else {
        alert(`${t("forgot.errorAlert")}: ${data.message}`);
        setMessage(`❌ ${data.message}`);
      }
    } catch (error) {
      alert(t("forgot.serverError"));
      setMessage(t("forgot.serverError"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-md w-full max-w-[400px]">
        <h1 className="text-2xl font-bold mb-2 text-center">{t("forgot.title")}</h1>
        <p className="text-gray-600 text-center mb-6 text-sm">{t("forgot.subtitle")}</p>

        <input
          type="email"
          placeholder={t("forgot.emailPlaceholder")}
          className="w-full border p-3 rounded mb-4"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <button
          type="submit"
          disabled={loading}
          className={`w-full text-white p-3 rounded font-bold transition ${
            loading ? "bg-gray-400 cursor-not-allowed" : "bg-black hover:bg-gray-800"
          }`}
        >
          {loading ? t("forgot.sending") : t("forgot.send")}
        </button>

        {message && (
          <p className={`mt-4 text-center font-semibold ${message.includes("✅") ? "text-green-600" : "text-red-600"}`}>
            {message}
          </p>
        )}

        <div className="mt-6 text-center">
          <Link href="/login" className="text-blue-600 text-sm hover:underline">
            {t("forgot.backToLogin")}
          </Link>
        </div>
      </form>
    </div>
  );
}