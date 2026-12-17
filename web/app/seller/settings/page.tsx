"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "../../components/LanguageProvider";

const API = "https://quicksy-5xdh.onrender.com";

export default function SellerSettingsPage() {
  const { t } = useLanguage();
  const [helperName, setHelperName] = useState("");
  const [helperPhone, setHelperPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API}/api/v1/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setHelperName(data.helperName || "");
        setHelperPhone(data.helperPhone || "");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const saveHelper = async () => {
    if (!helperName.trim()) return alert(t("settings.nameReq"));
    if (!/^\d{10}$/.test(helperPhone)) return alert(t("settings.phoneReq"));

    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API}/api/v1/auth/seller-helper`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ helperName, helperPhone }),
      });
      const data = await res.json();
      if (res.ok) alert(t("settings.saved"));
      else alert(data.message || t("settings.failed"));
    } catch (e) {
      alert(t("common.error"));
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return <div className="p-8 text-center">{t("settings.loading")}</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-md mx-auto bg-white p-6 rounded-xl shadow">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">{t("settings.title")}</h1>
          <Link href="/seller" className="text-blue-600 text-sm font-bold">
            {t("settings.back")}
          </Link>
        </div>

        <p className="text-sm text-gray-600 mb-4">{t("settings.desc")}</p>

        <input
          type="text"
          placeholder={t("settings.helperName")}
          value={helperName}
          onChange={(e) => setHelperName(e.target.value)}
          className="w-full border p-3 rounded mb-3"
        />
        <input
          type="tel"
          placeholder={t("settings.helperPhone")}
          maxLength={10}
          value={helperPhone}
          onChange={(e) => setHelperPhone(e.target.value)}
          className="w-full border p-3 rounded mb-4"
        />

        <button
          onClick={saveHelper}
          disabled={saving}
          className="w-full bg-blue-600 text-white py-3 rounded font-bold disabled:bg-gray-400"
        >
          {saving ? t("settings.saving") : t("settings.save")}
        </button>
      </div>
    </div>
  );
}