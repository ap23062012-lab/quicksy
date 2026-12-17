"use client";

import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLanguage } from "../../components/LanguageProvider";

function CreateReturnForm() {
  const { t } = useLanguage();
  const params = useSearchParams();

  const orderId = params.get("orderId");
  const type = params.get("type");

  const [reason, setReason] = useState("");
  const [image, setImage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submitRequest = async () => {
    if (!reason.trim()) return alert(t("returns.reasonPlaceholder"));
    setSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("https://quicksy-5xdh.onrender.com/api/v1/returns", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          orderId,
          type: type === "exchange" ? "Exchange" : "Return",
          reason,
          image,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        alert(t("returns.submittedSuccess"));
        window.location.href = "/orders";
      } else {
        alert(data.message || t("returns.failedSubmit"));
      }
    } catch (error) {
      console.error(error);
      alert(t("returns.serverError"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white p-8 rounded-xl shadow-lg w-full max-w-[500px]">
        <h1 className="text-3xl font-bold text-center mb-6">
          {type === "exchange"
            ? t("returns.createTitleExchange")
            : t("returns.createTitleReturn")}
        </h1>

        <input
          type="text"
          value={orderId || ""}
          disabled
          className="border p-3 rounded-lg w-full mb-4 bg-gray-100"
          placeholder={t("returns.orderId")}
        />

        <input
          type="text"
          value={type === "exchange" ? t("returns.exchangeType") : t("returns.returnType")}
          disabled
          className="border p-3 rounded-lg w-full mb-4 bg-gray-100"
          placeholder={t("returns.requestType")}
        />

        <textarea
          placeholder={t("returns.reasonPlaceholder")}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={5}
          className="border p-3 rounded-lg w-full mb-5"
          required
        />

        <label className="block text-sm font-bold mb-1">{t("returns.uploadImage")}</label>
        <input
          type="file"
          accept="image/*"
          className="border p-3 rounded-lg w-full mb-4"
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (!file) return;
            try {
              const formData = new FormData();
              formData.append("file", file);
              formData.append("upload_preset", "quicksy");

              const res = await fetch("https://api.cloudinary.com/v1_1/emlwwslw/image/upload", {
                method: "POST",
                body: formData,
              });
              const data = await res.json();
              if (data.secure_url) {
                setImage(data.secure_url);
                alert(t("returns.imageUploaded"));
              } else {
                alert(t("returns.imageUploadFailed"));
              }
            } catch (error) {
              console.error(error);
              alert(t("returns.imageUploadFailed"));
            }
          }}
        />

        {image && <img src={image} alt="Preview" className="w-40 h-40 object-cover rounded-lg mb-5" />}

        <button
          type="button"
          onClick={submitRequest}
          disabled={submitting || !reason.trim()}
          className={`w-full py-3 rounded-lg text-white font-bold ${
            submitting || !reason.trim() ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {submitting ? t("returns.submitting") : t("returns.submit")}
        </button>
      </div>
    </div>
  );
}

export default function CreateReturnPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <CreateReturnForm />
    </Suspense>
  );
}