"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../components/LanguageProvider";

export default function ProfilePage() {
  const { t } = useLanguage();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("https://quicksy-5xdh.onrender.com/api/v1/auth/profile", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        localStorage.clear();
        window.location.href = "/login";
        return;
      }
      setUser(await res.json());
    } catch (error) {
      console.error(error);
    }
  };

  const logout = () => {
    localStorage.clear();
    window.location.href = "/login";
  };

  if (!user) return <h1 className="text-center mt-20 text-2xl">{t("profile.loading")}</h1>;

  return (
    <div className="max-w-3xl mx-auto p-4 md:p-8">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <img
            src={user.profileImage || "/avatar.png"}
            alt="Profile"
            className="w-28 h-28 rounded-full object-cover border"
          />
          <div className="text-center sm:text-left">
            <h1 className="text-3xl font-bold">{user.name}</h1>
            <p className="text-gray-600">{user.email}</p>
            <p className="text-gray-600">{t("profile.role")}: {user.role}</p>
          </div>
        </div>

        <hr className="my-8" />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button onClick={() => router.push("/profile/edit")} className="bg-blue-600 text-white py-3 rounded-lg">{t("profile.editProfile")}</button>
          <button onClick={() => router.push("/orders")} className="bg-green-600 text-white py-3 rounded-lg">{t("profile.myOrders")}</button>
          <button onClick={() => router.push("/wishlist")} className="bg-pink-600 text-white py-3 rounded-lg">{t("profile.wishlist")}</button>
          <button onClick={() => router.push("/address")} className="bg-yellow-500 text-white py-3 rounded-lg">{t("profile.myAddresses")}</button>
          <button onClick={logout} className="bg-red-600 text-white py-3 rounded-lg sm:col-span-2">{t("profile.logout")}</button>
        </div>
      </div>
    </div>
  );
}