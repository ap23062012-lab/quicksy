"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "../components/LanguageProvider";

const API = "https://quicksy-5xdh.onrender.com";

export default function OrdersPage() {
  const { t } = useLanguage();
  const [orders, setOrders] = useState<any[]>([]);
  const [requestsByOrder, setRequestsByOrder] = useState<Record<number, any>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
    fetchRequests();
  }, []);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API}/api/v1/order`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setOrders(Array.isArray(data) ? data : []);
      else alert(data.message || t("orders.failedLoad"));
    } catch (error) {
      console.error(error);
      alert(t("orders.serverError"));
    } finally {
      setLoading(false);
    }
  };

  const fetchRequests = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API}/api/v1/returns/my`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data)) {
        const map: Record<number, any> = {};
        data.forEach((r: any) => {
          map[Number(r.OrderId)] = r;
        });
        setRequestsByOrder(map);
      }
    } catch (error) {
      console.error("Failed to load return requests", error);
    }
  };

  const cancelOrder = async (orderId: number) => {
    const confirmCancel = confirm(t("orders.cancelConfirm"));
    if (!confirmCancel) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API}/api/v1/order/${orderId}/cancel`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        alert(t("orders.cancelSuccess"));
        fetchOrders();
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error(error);
      alert(t("orders.serverError"));
    }
  };

  const statusLabel = (status: string) => {
    if (status === "Pending") return t("orders.placed");
    if (status === "Shipped") return t("orders.shipped");
    if (status === "Delivered") return t("orders.delivered");
    if (status === "Cancelled") return t("orders.cancelled");
    return status;
  };

  const requestStatusLabel = (status: string) => {
    if (status === "Pending") return t("orders.pending");
    if (status === "Approved") return t("orders.approved");
    if (status === "Rejected") return t("orders.rejected");
    return status;
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        {t("orders.loading")}
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <h1 className="text-3xl md:text-4xl font-bold text-center mb-8">
        {t("orders.title")}
      </h1>

      {orders.length === 0 ? (
        <div className="text-center text-gray-600">{t("orders.none")}</div>
      ) : (
        <div className="space-y-6 max-w-3xl mx-auto">
          {orders.map((order, orderIndex) => {
            const existingRequest = requestsByOrder[Number(order.id)];
            const anyExchangeable = order.products?.some(
              (p: any) => p.exchangeAvailable === true
            );

            const currentStep =
              order.status === "Pending"
                ? 0
                : order.status === "Shipped"
                ? 1
                : order.status === "Delivered"
                ? 2
                : -1;

            return (
              <div key={orderIndex} className="bg-white p-4 md:p-6 rounded-xl shadow">
                <div className="flex flex-col md:flex-row justify-between mb-4 gap-2">
                  <div>
                    <h2 className="text-lg md:text-xl font-bold">
                      {t("orders.order")} #{String(order.id).slice(0, 8)}
                    </h2>
                    <p className="text-gray-600 text-sm md:text-base">
                      {t("orders.status")}: {statusLabel(order.status)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {t("orders.delivery")}: {order.deliveryType || "BATCH"}{" "}
                      {order.deliverySlot ? `(${order.deliverySlot})` : ""}
                    </p>
                    <p className="text-sm text-gray-600">
                      {t("orders.payment")}: {order.paymentMethod || "Cash"}
                    </p>
                  </div>
                  <div className="md:text-right">
                    <p className="font-bold text-lg md:text-base">
                      ₹{order.totalAmount}
                    </p>
                    <p className="text-sm text-gray-500">
                      {t("orders.items")}: ₹{order.itemsTotal ?? order.totalAmount}
                    </p>
                    <p className="text-sm text-gray-500">
                      {t("orders.deliveryShort")}: ₹{order.deliveryCharge ?? 0}
                    </p>
                    <p className="text-gray-500 text-sm">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {order.status !== "Cancelled" && (
                  <div className="flex items-center justify-between my-4 text-xs md:text-sm">
                    {[t("orders.placed"), t("orders.shipped"), t("orders.delivered")].map(
                      (label, idx) => (
                        <div key={idx} className="flex-1 flex flex-col items-center">
                          <div
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-white ${
                              idx <= currentStep ? "bg-green-600" : "bg-gray-300"
                            }`}
                          >
                            {idx + 1}
                          </div>
                          <span className={idx <= currentStep ? "font-bold" : "text-gray-500"}>
                            {label}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                )}

                <hr className="mb-4" />

                <h3 className="font-bold mb-2">{t("orders.products")}</h3>
                {order.products?.map((product: any, index: number) => (
                  <div
                    key={index}
                    className="border rounded-lg p-3 mb-3 bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-16 h-16 object-cover rounded-md border"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-gray-200 rounded-md flex items-center justify-center text-xs text-gray-500">
                          No Img
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-sm md:text-base">
                          {product.name}
                        </p>
                        <p className="text-gray-500 text-sm">
                          {t("orders.qty")}: {product.quantity}
                        </p>
                        {product.shopName && (
                          <p className="text-xs text-gray-600">
                            {t("orders.shop")}: {product.shopName}
                          </p>
                        )}

                        {order.status === "Shipped" && product.helperPhone && (
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold">
                              {t("orders.helper")}:{" "}
                              {product.helperName || "Delivery Helper"}
                            </span>
                            <a
                              href={`tel:+91${product.helperPhone}`}
                              className="text-xs bg-green-600 text-white px-2 py-1 rounded"
                            >
                              {t("orders.call")}
                            </a>
                            <a
                              href={`https://wa.me/91${product.helperPhone}`}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs bg-emerald-600 text-white px-2 py-1 rounded"
                            >
                              {t("orders.whatsapp")}
                            </a>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <span className="font-bold text-sm md:text-base">
                        ₹{product.price}
                      </span>

                      {order.status === "Delivered" && (
                        <button
                          onClick={() => {
                            window.location.href = `/reviews/create?productId=${product.id}&productName=${encodeURIComponent(product.name)}`;
                          }}
                          className="text-xs bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full font-bold hover:bg-yellow-200 transition shadow-sm"
                        >
                          {t("orders.writeReview")}
                        </button>
                      )}
                    </div>
                  </div>
                ))}

                {order.status === "Delivered" && !existingRequest && (
                  <div className="flex flex-col sm:flex-row gap-3 mt-4">
                    <button
                      onClick={() => {
                        window.location.href = `/returns/create?orderId=${order.id}&type=return`;
                      }}
                      className="bg-orange-600 text-white px-4 py-2 rounded-lg w-full sm:w-auto"
                    >
                      {t("orders.return")}
                    </button>
                    {anyExchangeable && (
                      <button
                        onClick={() => {
                          window.location.href = `/returns/create?orderId=${order.id}&type=exchange`;
                        }}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg w-full sm:w-auto"
                      >
                        {t("orders.exchange")}
                      </button>
                    )}
                  </div>
                )}

                {existingRequest && (
                  <div className="mt-4 p-3 rounded-lg bg-gray-100 border">
                    <span className="font-bold text-sm md:text-base">
                      {existingRequest.type} {t("orders.request")}:{" "}
                      <span
                        className={
                          existingRequest.status === "Pending"
                            ? "text-orange-600"
                            : existingRequest.status === "Approved"
                            ? "text-green-600"
                            : "text-red-600"
                        }
                      >
                        {requestStatusLabel(existingRequest.status)}
                      </span>
                    </span>
                  </div>
                )}

                {order.status === "Pending" && (
                  <button
                    onClick={() => cancelOrder(order.id)}
                    className="mt-6 bg-red-600 text-white px-6 py-2 rounded-lg w-full md:w-auto"
                  >
                    {t("orders.cancelOrder")}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}