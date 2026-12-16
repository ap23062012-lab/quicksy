"use client";

import { useState } from "react";
import Link from "next/link";

export default function SignupPage() {
  const [role, setRole] = useState<"customer" | "seller">("customer");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    shopName: "",
    shopPhone: "",
    shopCategory: "",
    shopAddress: "",
    panNumber: "",
    gstin: "",
  });
  const [shopFrontPhoto, setShopFrontPhoto] = useState("");
  const [shopLicenseImage, setShopLicenseImage] = useState("");
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const uploadImage = async (file: File, setter: (url: string) => void) => {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("upload_preset", "quicksy");
      const res = await fetch("https://api.cloudinary.com/v1_1/emlwwslw/image/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (data.secure_url) {
        setter(data.secure_url);
        alert("Image uploaded successfully!");
      } else {
        alert("Upload failed");
      }
    } catch (e) {
      alert("Upload error");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const payload: any = {
        name: form.name,
        email: form.email,
        password: form.password,
        role,
      };

      if (role === "seller") {
        payload.shopName = form.shopName;
        payload.shopPhone = form.shopPhone;
        payload.shopCategory = form.shopCategory;
        payload.shopAddress = form.shopAddress;
        payload.panNumber = form.panNumber;
        payload.gstin = form.gstin;
        payload.shopFrontPhoto = shopFrontPhoto;
        payload.shopLicenseImage = shopLicenseImage;
      }

      const res = await fetch("https://quicksy-5xdh.onrender.com/api/v1/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        window.location.href = "/login";
      } else {
        setMessage(`❌ ${data.message}`);
      }
    } catch (error) {
      setMessage("❌ Server error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-md w-full max-w-lg">
        <h1 className="text-2xl font-bold mb-4 text-center">Create Account</h1>

        <div className="flex gap-2 mb-6">
          <button type="button" onClick={() => setRole("customer")} className={`flex-1 py-2 rounded font-bold ${role === "customer" ? "bg-black text-white" : "bg-gray-200"}`}>
            Customer
          </button>
          <button type="button" onClick={() => setRole("seller")} className={`flex-1 py-2 rounded font-bold ${role === "seller" ? "bg-black text-white" : "bg-gray-200"}`}>
            Seller / Shop
          </button>
        </div>

        <input type="text" placeholder="Full Name" className="w-full border p-3 rounded mb-3" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input type="email" placeholder="Email" className="w-full border p-3 rounded mb-3" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <input type="password" placeholder="Password (min 6)" minLength={6} className="w-full border p-3 rounded mb-3" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />

        {role === "seller" && (
          <>
            <input type="text" placeholder="Shop Name *" className="w-full border p-3 rounded mb-3" value={form.shopName} onChange={(e) => setForm({ ...form, shopName: e.target.value })} required />
            <input type="tel" placeholder="Shop Phone (10 digits) *" maxLength={10} className="w-full border p-3 rounded mb-3" value={form.shopPhone} onChange={(e) => setForm({ ...form, shopPhone: e.target.value })} required />
            <input type="text" placeholder="Category (Kirana, Pharmacy, Clothing...)" className="w-full border p-3 rounded mb-3" value={form.shopCategory} onChange={(e) => setForm({ ...form, shopCategory: e.target.value })} />
            <textarea placeholder="Full Shop Address *" className="w-full border p-3 rounded mb-3" rows={3} value={form.shopAddress} onChange={(e) => setForm({ ...form, shopAddress: e.target.value })} required />
            <input type="text" placeholder="PAN Card Number *" className="w-full border p-3 rounded mb-3" value={form.panNumber} onChange={(e) => setForm({ ...form, panNumber: e.target.value })} required />
            <input type="text" placeholder="GSTIN (optional)" className="w-full border p-3 rounded mb-3" value={form.gstin} onChange={(e) => setForm({ ...form, gstin: e.target.value })} />

            <label className="block text-sm font-bold mb-1">Shop Front Photo * (with signboard)</label>
            <input type="file" accept="image/*" className="mb-3" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadImage(f, setShopFrontPhoto); }} required={!shopFrontPhoto} />
            {shopFrontPhoto && <img src={shopFrontPhoto} className="w-32 h-32 object-cover rounded border mb-3" />}

            <label className="block text-sm font-bold mb-1">Shop License / ID Image (optional)</label>
            <input type="file" accept="image/*" className="mb-3" onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadImage(f, setShopLicenseImage); }} />
            {shopLicenseImage && <img src={shopLicenseImage} className="w-32 h-32 object-cover rounded border mb-3" />}

            {uploading && <p className="text-blue-600 text-sm mb-2">Uploading image...</p>}
          </>
        )}

        <button type="submit" disabled={loading || uploading} className="w-full bg-black text-white p-3 rounded font-bold disabled:bg-gray-400">
          {loading ? "Submitting..." : role === "seller" ? "Submit Seller Application" : "Sign Up"}
        </button>

        {message && <p className="mt-4 text-center font-semibold text-red-600">{message}</p>}

        <p className="text-center mt-4 text-sm">
          Already have an account? <Link href="/login" className="text-blue-600 hover:underline">Login</Link>
        </p>
      </form>
    </div>
  );
}