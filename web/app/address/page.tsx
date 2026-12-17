"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "../components/LanguageProvider";

export default function AddressPage() {
  const { t } = useLanguage();
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    wing: "",
    flat: "",
    society: "",
    city: "",
    state: "",
    pincode: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/login";
      return;
    }
    fetchAddresses();
  }, []);

  const fetchAddresses = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        "https://quicksy-5xdh.onrender.com/api/v1/address",
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.status === 401) {
        localStorage.clear();
        window.location.href = "/login";
        return;
      }
      const data = await res.json();
      setAddresses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!/^\d{10}$/.test(formData.phone)) {
      return alert(t("address.phoneError"));
    }
    if (!formData.wing.trim() || !formData.flat.trim()) {
      return alert(t("address.wingFlatError"));
    }
    if (!formData.society.trim()) {
      return alert(t("address.societyError"));
    }

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(
        "https://quicksy-5xdh.onrender.com/api/v1/address",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await res.json();
      if (res.ok) {
        alert(t("address.saved"));
        setFormData({
          fullName: "",
          phone: "",
          wing: "",
          flat: "",
          society: "",
          city: "",
          state: "",
          pincode: "",
        });
        fetchAddresses();
      } else {
        alert(data.message || t("address.failed"));
      }
    } catch (error) {
      console.error(error);
      alert(t("common.error"));
    }
  };

  if (loading) return <div className="p-8 text-center">{t("common.loading")}</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h1 className="text-3xl font-bold mb-6 text-center">
            {t("address.title")}
          </h1>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="text"
              name="fullName"
              placeholder={t("address.fullName")}
              value={formData.fullName}
              onChange={handleChange}
              className="border p-3 rounded"
              required
            />
            <input
              type="tel"
              name="phone"
              placeholder={t("address.phone")}
              value={formData.phone}
              onChange={handleChange}
              className="border p-3 rounded"
              maxLength={10}
              required
            />
            <input
              type="text"
              name="wing"
              placeholder={t("address.wing")}
              value={formData.wing}
              onChange={handleChange}
              className="border p-3 rounded"
              required
            />
            <input
              type="text"
              name="flat"
              placeholder={t("address.flat")}
              value={formData.flat}
              onChange={handleChange}
              className="border p-3 rounded"
              required
            />
            <input
              type="text"
              name="society"
              placeholder={t("address.society")}
              value={formData.society}
              onChange={handleChange}
              className="border p-3 rounded"
              required
            />
            <input
              type="text"
              name="city"
              placeholder={t("address.city")}
              value={formData.city}
              onChange={handleChange}
              className="border p-3 rounded"
            />
            <input
              type="text"
              name="state"
              placeholder={t("address.state")}
              value={formData.state}
              onChange={handleChange}
              className="border p-3 rounded"
            />
            <input
              type="text"
              name="pincode"
              placeholder={t("address.pincode")}
              value={formData.pincode}
              onChange={handleChange}
              className="border p-3 rounded"
            />

            <button
              type="submit"
              className="bg-green-600 text-white py-3 rounded-lg font-bold"
            >
              {t("address.save")}
            </button>
          </form>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold mb-4">
            {t("address.mySaved")}
          </h2>
          {addresses.length === 0 ? (
            <p className="text-gray-500">{t("address.none")}</p>
          ) : (
            <div className="space-y-3">
              {addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="border rounded-lg p-4 bg-gray-50"
                >
                  <p className="font-bold">
                    {addr.fullName} ({addr.phone})
                  </p>
                  <p>
                    {addr.wing ? `${addr.wing}, ` : ""}
                    {addr.flat ? `${addr.flat}, ` : ""}
                    {addr.society || addr.area || addr.house}
                  </p>
                  <p>
                    {addr.city}, {addr.state} - {addr.pincode}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}