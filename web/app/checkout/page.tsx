"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "../components/LanguageProvider";

const API = "https://quicksy-5xdh.onrender.com";
const URGENT_FEE = 15;

function getISTNow() {
  const now = new Date();
  const utc = now.getTime() + now.getTimezoneOffset() * 60000;
  return new Date(utc + 5.5 * 3600000);
}

function buildBatchSlots() {
  const ist = getISTNow();
  const minutes = ist.getHours() * 60 + ist.getMinutes();
  const todayDate = ist.toISOString().slice(0, 10);
  const tomorrow = new Date(ist);
  tomorrow.setDate(ist.getDate() + 1);
  const tomorrowDate = tomorrow.toISOString().slice(0, 10);

  const slots: {
    value: string;
    time: string;
    day: "today" | "tomorrow";
    disabled: boolean;
  }[] = [];

  if (minutes < 18 * 60 + 45) {
    if (minutes < 13 * 60 + 15) {
      slots.push({ value: `${todayDate} 1:30 PM`, time: "1:30 PM", day: "today", disabled: false });
    } else {
      slots.push({ value: `${todayDate} 1:30 PM`, time: "1:30 PM", day: "today", disabled: true });
    }
    slots.push({ value: `${todayDate} 7:00 PM`, time: "7:00 PM", day: "today", disabled: false });
  } else {
    slots.push({ value: `${tomorrowDate} 1:30 PM`, time: "1:30 PM", day: "tomorrow", disabled: false });
    slots.push({ value: `${tomorrowDate} 7:00 PM`, time: "7:00 PM", day: "tomorrow", disabled: false });
  }

  return slots;
}

export default function CheckoutPage() {
  const { t } = useLanguage();
  const [address, setAddress] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [itemsTotal, setItemsTotal] = useState(0);

  const [deliveryType, setDeliveryType] = useState<"BATCH" | "URGENT">("BATCH");
  const [batchSlots, setBatchSlots] = useState<any[]>([]);
  const [batchSlot, setBatchSlot] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"Cash" | "UPI">("Cash");
  const [placing, setPlacing] = useState(false);

  const calcItemsTotal = (list: any[]) =>
    list.reduce((sum, item) => {
      const exact = Number(item.Product?.mrpPrice ?? item.Product?.price ?? 0);
      return sum + exact * Number(item.quantity || 0);
    }, 0);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const updateSlots = () => {
      const slots = buildBatchSlots();
      setBatchSlots(slots);
      setBatchSlot((prev) => {
        if (slots.some((s) => s.value === prev && !s.disabled)) return prev;
        const first = slots.find((s) => !s.disabled);
        return first?.value || "";
      });
    };
    updateSlots();
    const timer = setInterval(updateSlots, 60000);
    return () => clearInterval(timer);
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const buyNowProductId = localStorage.getItem("buyNowProductId");

      const addressRes = await fetch(`${API}/api/v1/address`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const addressData = await addressRes.json();
      setAddress(addressData[0] || null);

      let list: any[] = [];

      if (buyNowProductId) {
        const productsRes = await fetch(`${API}/api/v1/products`);
        const products = await productsRes.json();
        const product = products.find((p: any) => p.id.toString() === buyNowProductId);
        if (product) list = [{ Product: product, quantity: 1 }];
        localStorage.removeItem("buyNowProductId");
      } else {
        const cartRes = await fetch(`${API}/api/v1/cart`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const cartData = await cartRes.json();
        list = Array.isArray(cartData) ? cartData : [];
      }

      setItems(list);
      setItemsTotal(calcItemsTotal(list));
    } catch (error) {
      console.error(error);
    }
  };

  const deliveryCharge =
    deliveryType === "URGENT" && itemsTotal < 100 ? URGENT_FEE : 0;
  const grandTotal = itemsTotal + deliveryCharge;

  const placeOrder = async () => {
    if (!address) return alert(t("checkout.addAddressFirst"));
    if (!address.wing || !address.flat || !address.society)
      return alert(t("checkout.addAddressDetails"));
    if (!/^\d{10}$/.test(String(address.phone || "")))
      return alert(t("checkout.phone10"));
    if (items.length === 0) return alert(t("checkout.cartEmpty"));

    if (deliveryType === "BATCH") {
      const selected = batchSlots.find((s) => s.value === batchSlot);
      if (!batchSlot || !selected || selected.disabled)
        return alert(t("checkout.chooseSlot"));
    }

    setPlacing(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API}/api/v1/order`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          products: items.map((item: any) => ({
            id: item.Product?.id,
            name: item.Product?.name,
            price: item.Product?.mrpPrice ?? item.Product?.price,
            quantity: item.quantity,
            sellerId: item.Product?.UserId,
            exchangeAvailable: item.Product?.exchangeAvailable,
            stock: item.Product?.stock,
            image: item.Product?.image || item.Product?.imageUrl,
          })),
          deliveryType,
          deliverySlot:
            deliveryType === "BATCH" ? batchSlot : t("checkout.urgentSlot"),
          paymentMethod,
          shippingAddress: {
            fullName: address.fullName,
            phone: address.phone,
            wing: address.wing,
            flat: address.flat,
            society: address.society,
            house: address.house,
            area: address.area,
            city: address.city,
            state: address.state,
            pincode: address.pincode,
          },
        }),
      });

      const data = await res.json();
      if (res.ok) {
        alert(t("checkout.orderPlaced"));
        window.location.href = "/orders";
      } else {
        alert(data.message || t("checkout.failed"));
      }
    } catch (error) {
      console.error(error);
      alert(t("common.error"));
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <h1 className="text-3xl md:text-4xl font-bold mb-8 text-center">
        {t("checkout.title")}
      </h1>

      {!address ? (
        <div className="text-center">
          <p className="mb-4">{t("checkout.noAddress")}</p>
          <a href="/address">
            <button className="bg-blue-600 text-white px-6 py-3 rounded">
              {t("checkout.addAddress")}
            </button>
          </a>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-bold mb-3">
              {t("checkout.deliveryAddress")}
            </h2>
            <p className="font-semibold">{address.fullName}</p>
            <p>{address.phone}</p>
            <p>
              {address.wing ? `${address.wing}, ` : ""}
              {address.flat ? `${address.flat}, ` : ""}
              {address.society || address.area || address.house}
            </p>
            <p>
              {address.city}, {address.state} - {address.pincode}
            </p>

            {(!address.wing || !address.flat || !address.society) && (
              <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded text-red-700 text-sm">
                {t("checkout.addressRequired")}{" "}
                <a href="/address" className="underline font-bold">
                  {t("checkout.updateAddress")}
                </a>
              </div>
            )}
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-bold mb-3">
              {t("checkout.deliveryOption")}
            </h2>

            <label className="flex items-start gap-3 p-3 border rounded-lg mb-3 cursor-pointer">
              <input
                type="radio"
                checked={deliveryType === "BATCH"}
                onChange={() => setDeliveryType("BATCH")}
                className="mt-1"
              />
              <span>
                <strong>{t("checkout.batchTitle")}</strong>
                <span className="block text-sm text-gray-600">
                  {t("checkout.batchSub")}
                </span>
              </span>
            </label>

            {deliveryType === "BATCH" && (
              <div className="ml-6 mb-4 space-y-2">
                {batchSlots.map((slot) => (
                  <label
                    key={slot.value}
                    className={`flex items-center gap-2 ${
                      slot.disabled ? "text-gray-400" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="batchSlot"
                      value={slot.value}
                      checked={batchSlot === slot.value}
                      disabled={slot.disabled}
                      onChange={(e) => setBatchSlot(e.target.value)}
                    />
                    {slot.day === "today"
                      ? t("checkout.today")
                      : t("checkout.tomorrow")}{" "}
                    {slot.time} {slot.disabled ? t("checkout.closed") : ""}
                  </label>
                ))}
              </div>
            )}

            <label className="flex items-start gap-3 p-3 border rounded-lg cursor-pointer">
              <input
                type="radio"
                checked={deliveryType === "URGENT"}
                onChange={() => setDeliveryType("URGENT")}
                className="mt-1"
              />
              <span>
                <strong>
                  {t("checkout.urgentTitle")} (
                  {itemsTotal >= 100
                    ? t("checkout.urgentFree")
                    : `₹${URGENT_FEE}`}
                  )
                </strong>
                <span className="block text-sm text-gray-600">
                  {t("checkout.urgentSub")}
                </span>
              </span>
            </label>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-bold mb-3">
              {t("checkout.paymentOnDelivery")}
            </h2>
            <div className="space-y-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={paymentMethod === "Cash"}
                  onChange={() => setPaymentMethod("Cash")}
                />
                {t("checkout.cash")}
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  checked={paymentMethod === "UPI"}
                  onChange={() => setPaymentMethod("UPI")}
                />
                {t("checkout.upi")}
              </label>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-2xl font-bold mb-3">
              {t("checkout.orderSummary")}
            </h2>

            {items.map((item, index) => {
              const exact = Number(item.Product?.mrpPrice ?? item.Product?.price ?? 0);
              return (
                <div
                  key={index}
                  className="flex items-center justify-between mb-3 border-b pb-3"
                >
                  <div className="flex items-center gap-4">
                    {item.Product?.image && (
                      <img
                        src={item.Product.image}
                        alt={item.Product.name}
                        className="w-12 h-12 rounded object-cover border"
                      />
                    )}
                    <span className="font-semibold">
                      {item.Product?.name} × {item.quantity}
                    </span>
                  </div>
                  <span className="font-bold">
                    ₹{exact * Number(item.quantity)}
                  </span>
                </div>
              );
            })}

            <div className="mt-4 space-y-1 text-right">
              <p>
                {t("checkout.itemsTotal")}: <strong>₹{itemsTotal}</strong>
              </p>
              <p>
                {t("checkout.deliveryCharge")}: <strong>₹{deliveryCharge}</strong>
              </p>
              <p className="text-xl font-bold">
                {t("checkout.grandTotal")}: ₹{grandTotal}
              </p>
            </div>
          </div>

          <button
            onClick={placeOrder}
            disabled={placing}
            className="bg-green-600 text-white px-8 py-3 rounded-lg w-full font-bold text-lg hover:bg-green-700 transition disabled:bg-gray-400"
          >
            {placing ? t("checkout.placing") : t("checkout.placeOrder")}
          </button>
        </div>
      )}
    </div>
  );
}