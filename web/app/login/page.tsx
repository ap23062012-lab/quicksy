"use client";

import { useState } from "react";
import { useLanguage } from "../components/LanguageProvider";

export default function LoginPage() {
  const { t } = useLanguage();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(t("login.loggingIn"));

    try {
      const res = await fetch(
        "https://quicksy-5xdh.onrender.com/api/v1/auth/login",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        }
      );

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("role", data.user.role);

        setMessage(t("login.success"));
        window.location.href = "/dashboard";
      } else {
        setMessage(`❌ ${data.message}`);
      }
    } catch (error) {
      setMessage(t("login.serverError"));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <form
        onSubmit={handleLogin}
        className="bg-white p-8 rounded-xl shadow-md w-full max-w-[350px]"
      >
        <h1 className="text-2xl font-bold mb-6 text-center">
          {t("login.title")}
        </h1>

        <input
          type="email"
          placeholder={t("login.email")}
          className="w-full border p-3 rounded mb-4"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          placeholder={t("login.password")}
          className="w-full border p-3 rounded mb-4"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button
          type="submit"
          className="w-full bg-black text-white p-3 rounded hover:bg-gray-800 transition"
        >
          {t("login.button")}
        </button>

        <div className="text-center mt-5">
          <a
            href="/forgot-password"
            className="text-blue-600 text-sm font-semibold hover:underline"
          >
            {t("login.forgot")}
          </a>
        </div>

        {message && (
          <p className="mt-4 text-center text-sm font-medium">{message}</p>
        )}
      </form>
    </div>
  );
}