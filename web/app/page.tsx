"use client";

import Link from "next/link";
import { useLanguage } from "./components/LanguageProvider";

export default function HomePage() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-4">
      <h1 className="text-5xl font-bold mb-2 text-yellow-500">
        {t("home.brand")}
      </h1>

      <p className="text-gray-700 text-center mb-2 max-w-md">
        {t("home.subtitle")}
      </p>

      <p className="text-sm font-semibold text-gray-900 mb-1 text-center">
        {t("home.tagline")}
      </p>
      <p className="text-xs italic text-gray-500 mb-8 text-center">
        {t("home.ads")}
      </p>

      <div className="flex gap-4">
        <Link href="/login">
          <button className="bg-black text-white px-6 py-3 rounded-lg">
            {t("home.login")}
          </button>
        </Link>

        <Link href="/signup">
          <button className="bg-white border px-6 py-3 rounded-lg">
            {t("home.signup")}
          </button>
        </Link>
      </div>
    </div>
  );
}