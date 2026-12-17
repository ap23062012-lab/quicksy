"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "../../components/LanguageProvider";

export default function SellerReturnsPage() {
  const { t } = useLanguage();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("https://quicksy-5xdh.onrender.com/api/v1/returns/seller", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setRequests(data);
      else alert(data.message);
    } catch (error) {
      console.error(error);
      alert(t("sellerReturns.serverError"));
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, status: "Approved" | "Rejected") => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`https://quicksy-5xdh.onrender.com/api/v1/returns/${id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (res.ok) {
        alert(`${t("sellerReturns.status")}: ${status}`);
        fetchRequests();
      } else {
        alert(data.message || t("sellerReturns.failedUpdate"));
      }
    } catch (error) {
      console.error(error);
      alert(t("sellerReturns.serverError"));
    }
  };

  const statusLabel = (status: string) => {
    if (status === "Pending") return t("sellerReturns.pending");
    if (status === "Approved") return t("sellerReturns.approvedStatus");
    if (status === "Rejected") return t("sellerReturns.rejectedStatus");
    return status;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-2xl">
        {t("sellerReturns.loading")}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <h1 className="text-3xl md:text-4xl font-bold text-center mb-8">
        {t("sellerReturns.title")}
      </h1>

      {requests.length === 0 ? (
        <div className="text-center text-2xl text-gray-500">
          {t("sellerReturns.noRequests")}
        </div>
      ) : (
        <div className="space-y-6 max-w-3xl mx-auto">
          {requests.map((request) => (
            <div key={request.id} className="bg-white rounded-xl shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-3">
                {t("sellerReturns.order")} #{request.Order?.id}
              </h2>

              <p className="mb-2">
                <strong>{t("sellerReturns.type")}:</strong> {request.type}
              </p>
              <p className="mb-2">
                <strong>{t("sellerReturns.reason")}:</strong> {request.reason}
              </p>
              <p className="mb-2">
                <strong>{t("sellerReturns.status")}:</strong>{" "}
                <span
                  className={`font-bold ${
                    request.status === "Pending"
                      ? "text-orange-600"
                      : request.status === "Approved"
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  {statusLabel(request.status)}
                </span>
              </p>
              <p className="mb-4">
                <strong>{t("sellerReturns.orderTotal")}:</strong> ₹{request.Order?.totalAmount}
              </p>

              {request.image && (
                <img src={request.image} alt="Proof" className="w-56 rounded-lg border mb-5" />
              )}

              {request.status === "Pending" && (
                <div className="flex gap-4">
                  <button
                    onClick={() => updateStatus(request.id, "Approved")}
                    className="bg-green-600 text-white px-6 py-2 rounded-lg"
                  >
                    {t("sellerReturns.approve")}
                  </button>
                  <button
                    onClick={() => updateStatus(request.id, "Rejected")}
                    className="bg-red-600 text-white px-6 py-2 rounded-lg"
                  >
                    {t("sellerReturns.reject")}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}