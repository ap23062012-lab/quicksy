"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLanguage } from "../components/LanguageProvider";

const API = "https://quicksy-5xdh.onrender.com";

export default function SellerPage() {
  const { t } = useLanguage();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [myId, setMyId] = useState<number | null>(null);
  const [sellerHelper, setSellerHelper] = useState({
    helperName: "",
    helperPhone: "",
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setMyId(Number(payload.id));
      } catch (_) {}
    }
    fetchSellerOrders();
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
        setSellerHelper({
          helperName: data.helperName || "",
          helperPhone: data.helperPhone || "",
        });
      }
    } catch (_) {}
  };

  const fetchSellerOrders = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API}/api/v1/order/seller-orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setOrders(data);
      else alert(data.message || t("seller.failedLoad"));
    } catch (error) {
      console.error(error);
      alert(t("seller.serverError"));
    } finally {
      setLoading(false);
    }
  };

  const changeHelper = async (
    orderId: number,
    currentName: string,
    currentPhone: string
  ) => {
    const newName = prompt(
      t("seller.helperPromptName"),
      currentName || sellerHelper.helperName || ""
    );
    if (newName === null) return;
    const newPhone = prompt(
      t("seller.helperPromptPhone"),
      currentPhone || sellerHelper.helperPhone || ""
    );
    if (newPhone === null) return;

    if (!newName.trim() || !/^\d{10}$/.test(newPhone)) {
      return alert(t("seller.helperRequired"));
    }

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API}/api/v1/order/${orderId}/helper`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ helperName: newName, helperPhone: newPhone }),
      });
      const data = await res.json();
      if (res.ok) {
        alert(t("seller.helperUpdated"));
        fetchSellerOrders();
      } else {
        alert(data.message || t("seller.helperRequired"));
      }
    } catch (error) {
      console.error(error);
      alert(t("seller.serverError"));
    }
  };

  const updateStatus = async (orderId: number, status: string) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API}/api/v1/order/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (res.ok) {
        alert(t("seller.statusUpdated"));
        fetchSellerOrders();
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error(error);
      alert(t("seller.serverError"));
    }
  };

  const statusLabel = (status: string) => {
    if (status === "Pending") return t("orders.placed");
    if (status === "Shipped") return t("orders.shipped");
    if (status === "Delivered") return t("orders.delivered");
    if (status === "Cancelled") return t("orders.cancelled");
    return status;
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        {t("seller.loading")}
      </div>
    );

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 max-w-4xl mx-auto">
        <h1 className="text-3xl md:text-4xl font-bold">{t("seller.title")}</h1>
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <Link
            href="/seller/settings"
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg font-bold shadow-md text-center"
          >
            {t("seller.helperSettings")}
          </Link>
          <Link
            href="/seller/returns"
            className="bg-yellow-600 hover:bg-yellow-700 text-white px-5 py-3 rounded-lg font-bold shadow-md text-center"
          >
            {t("seller.manageReturns")}
          </Link>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="text-center text-gray-600">{t("seller.noOrders")}</div>
      ) : (
        <div className="space-y-6 max-w-4xl mx-auto">
          {orders.map((order) => {
            const myProducts = Array.isArray(order.products)
              ? order.products.filter(
                  (p: any) => Number(p.sellerId) === Number(myId)
                )
              : [];
            const productsToShow =
              myProducts.length > 0 ? myProducts : order.products || [];
            const helperProduct = productsToShow.find(
              (p: any) => p.helperName || p.helperPhone
            );
            const helperName =
              helperProduct?.helperName ||
              order.helperName ||
              sellerHelper.helperName ||
              "";
            const helperPhone =
              helperProduct?.helperPhone ||
              order.helperPhone ||
              sellerHelper.helperPhone ||
              "";

            return (
              <div key={order.id} className="bg-white p-4 md:p-6 rounded-xl shadow">
                <div className="flex flex-col md:flex-row justify-between mb-4 gap-2">
                  <div>
                    <h2 className="text-lg md:text-xl font-bold">
                      {t("seller.order")} #{order.id}
                    </h2>
                    <p className="text-gray-600">
                      {t("seller.status")}: {statusLabel(order.status)}
                    </p>
                    <p className="text-sm text-gray-600">
                      {t("seller.delivery")}: {order.deliveryType || "BATCH"}{" "}
                      {order.deliverySlot ? `(${order.deliverySlot})` : ""}
                    </p>
                    <p className="text-sm text-gray-600">
                      {t("seller.payment")}: {order.paymentMethod || "Cash"}
                    </p>
                  </div>
                  <div className="md:text-right">
                    <p className="font-bold">₹{order.totalAmount}</p>
                    <p className="text-sm text-gray-500">
                      {t("seller.items")}: ₹{order.itemsTotal ?? order.totalAmount}
                    </p>
                    <p className="text-sm text-gray-500">
                      {t("orders.deliveryShort")}: ₹{order.deliveryCharge ?? 0}
                    </p>
                    <p className="text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <hr className="mb-4" />

                <h3 className="font-bold mb-2">{t("seller.productsSold")}</h3>
                {productsToShow.map((product: any, index: number) => (
                  <div
                    key={index}
                    className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 border-b pb-3 gap-3"
                  >
                    <div className="flex items-center gap-4">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-14 h-14 object-cover rounded-md border"
                        />
                      ) : (
                        <div className="w-14 h-14 bg-gray-200 rounded-md flex items-center justify-center text-xs text-gray-500">
                          No Img
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-sm md:text-base">
                          {product.name}
                        </p>
                        <p className="text-gray-500 text-sm">
                          {t("seller.qty")}: {product.quantity}
                        </p>
                      </div>
                    </div>
                    <span className="font-bold text-sm md:text-base">
                      ₹{product.price}
                    </span>
                  </div>
                ))}

                <hr className="my-4" />

                <h3 className="font-bold mb-2">{t("seller.deliveryAddress")}</h3>
                {order.shippingAddress ? (
                  <div className="text-gray-700 text-sm">
                    <p>
                      <strong>{t("seller.name")}:</strong>{" "}
                      {order.shippingAddress.fullName}
                    </p>
                    <p>
                      <strong>{t("seller.phone")}:</strong>{" "}
                      {order.shippingAddress.phone}
                    </p>
                    <p>
                      <strong>{t("seller.wingFlat")}:</strong>{" "}
                      {order.shippingAddress.wing || "-"} /{" "}
                      {order.shippingAddress.flat ||
                        order.shippingAddress.house ||
                        "-"}
                    </p>
                    <p>
                      <strong>{t("seller.society")}:</strong>{" "}
                      {order.shippingAddress.society ||
                        order.shippingAddress.area ||
                        "-"}
                    </p>
                    <p>
                      <strong>{t("seller.city")}:</strong>{" "}
                      {order.shippingAddress.city},{" "}
                      {order.shippingAddress.state} -{" "}
                      {order.shippingAddress.pincode}
                    </p>
                  </div>
                ) : (
                  <p>{t("checkout.noAddress")}</p>
                )}

                {order.status === "Pending" && (
                  <div className="mt-4 p-3 bg-blue-50 border rounded-lg">
                    <p className="font-bold text-sm">
                      {t("seller.deliveryHelper")}
                    </p>
                    {helperName && helperPhone ? (
                      <p className="text-sm">
                        {helperName} — {helperPhone}
                      </p>
                    ) : (
                      <p className="text-sm text-red-600">
                        {t("seller.noHelper")}{" "}
                        <Link href="/seller/settings" className="underline">
                          {t("seller.setInSettings")}
                        </Link>
                      </p>
                    )}
                    <button
                      onClick={() =>
                        changeHelper(order.id, helperName, helperPhone)
                      }
                      className="mt-2 bg-white border px-3 py-1 rounded text-sm font-bold"
                    >
                      {t("seller.changeHelper")}
                    </button>
                  </div>
                )}

                <div className="flex gap-4 mt-6">
                  {order.status === "Pending" && (
                    <button
                      onClick={() => {
                        if (
                          !helperName ||
                          !/^\d{10}$/.test(String(helperPhone))
                        ) {
                          alert(t("seller.helperMissing"));
                          return;
                        }
                        updateStatus(order.id, "Shipped");
                      }}
                      className="bg-blue-600 text-white px-4 py-2 rounded w-full md:w-auto"
                    >
                      {t("seller.markShipped")}
                    </button>
                  )}
                  {order.status === "Shipped" && (
                    <button
                      onClick={() => updateStatus(order.id, "Delivered")}
                      className="bg-green-600 text-white px-4 py-2 rounded w-full md:w-auto"
                    >
                      {t("seller.markDelivered")}
                    </button>
                  )}
                  {order.status === "Delivered" && (
                    <span className="bg-green-100 text-green-700 px-4 py-2 rounded font-semibold">
                      {t("seller.delivered")}
                    </span>
                  )}
                  {order.status === "Cancelled" && (
                    <span className="bg-red-100 text-red-700 px-4 py-2 rounded font-semibold">
                      {t("seller.orderCancelled")}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}