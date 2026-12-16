"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLanguage } from "./LanguageProvider";

export default function Navbar() {
  const { lang, setLang, t } = useLanguage();
  const [role, setRole] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotif, setShowNotif] = useState(false);

  const [showFeedback, setShowFeedback] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  useEffect(() => {
    const userRole = localStorage.getItem("role") || "";
    setRole(userRole);
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const onPop = () => {
      setShowFeedback(false);
      setShowNotif(false);
      setIsOpen(false);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const fetchNotifications = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const res = await fetch("https://quicksy-5xdh.onrender.com/api/v1/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) setNotifications(await res.json());
    } catch (_) {}
  };

  const markAsRead = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    if (notifications.some((n) => !n.isRead)) {
      try {
        await fetch("https://quicksy-5xdh.onrender.com/api/v1/notifications/read", {
          method: "PUT",
          headers: { Authorization: `Bearer ${token}` },
        });
        setNotifications(notifications.map((n) => ({ ...n, isRead: true })));
      } catch (_) {}
    }
  };

  const openNotifications = () => {
    window.history.pushState({ modal: "notif" }, "");
    setShowNotif(true);
    markAsRead();
  };

  const closeNotifications = () => {
    setShowNotif(false);
    if (window.history.state?.modal === "notif") window.history.back();
  };

  const toggleNotifications = () => {
    if (showNotif) closeNotifications();
    else openNotifications();
  };

  const openFeedback = () => {
    window.history.pushState({ modal: "feedback" }, "");
    setShowFeedback(true);
  };

  const closeFeedback = () => {
    setShowFeedback(false);
    if (window.history.state?.modal === "feedback") window.history.back();
  };

  const submitFeedback = async () => {
    if (!feedbackMsg.trim()) return;
    setSubmittingFeedback(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("https://quicksy-5xdh.onrender.com/api/v1/feedback", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ message: feedbackMsg }),
      });
      if (res.ok) {
        alert("Thank you! Your feedback has been submitted.");
        setFeedbackMsg("");
        closeFeedback();
      } else {
        alert("Failed to submit feedback.");
      }
    } catch (_) {
      alert("Server error");
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <>
      <nav className="bg-black text-white shadow-lg relative z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between px-4 py-4 md:px-6">
          <Link href="/" className="text-2xl font-bold text-yellow-400">
            Quicksy
          </Link>

          <div className="flex items-center gap-2 md:gap-4">
            {/* Language Switcher */}
            <button
              onClick={() => setLang(lang === "en" ? "hi" : "en")}
              className="text-xs md:text-sm border border-gray-600 px-2 py-1 rounded hover:border-yellow-400 hover:text-yellow-400 transition"
              title="Change Language"
            >
              {lang === "en" ? "हिंदी" : "EN"}
            </button>

            <button
              onClick={openFeedback}
              className="text-xl md:text-2xl focus:outline-none hover:text-yellow-400 transition"
              title={t("nav.feedback")}
            >
              💬
            </button>

            <div className="relative">
              <button
                onClick={toggleNotifications}
                className="text-xl md:text-2xl focus:outline-none relative hover:text-yellow-400 transition"
              >
                🔔
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 bg-red-600 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-black">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotif && (
                <div className="absolute right-0 mt-3 w-72 md:w-80 bg-white text-black rounded-lg shadow-xl border border-gray-200 overflow-hidden">
                  <div className="bg-gray-100 p-3 font-bold border-b flex justify-between items-center">
                    <span>{t("nav.notifications")}</span>
                    <button onClick={closeNotifications} className="text-gray-500 hover:text-black">
                      ✕
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-4 text-center text-gray-500">
                        {t("nav.noNotifications")}
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div
                          key={notif.id}
                          onClick={() => {
                            setShowNotif(false);
                            window.location.href = notif.link || "/";
                          }}
                          className={`p-4 border-b cursor-pointer hover:bg-gray-50 ${
                            !notif.isRead ? "bg-blue-50" : ""
                          }`}
                        >
                          <p className="text-sm">{notif.message}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(notif.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              className="md:hidden text-2xl focus:outline-none"
              onClick={() => setIsOpen(!isOpen)}
            >
              ☰
            </button>
          </div>

          <div
            className={`${
              isOpen ? "flex" : "hidden"
            } md:flex flex-col md:flex-row absolute md:relative top-full left-0 w-full md:w-auto bg-black md:bg-transparent p-4 md:p-0 gap-4 md:gap-6 items-start md:items-center`}
          >
            <Link href="/" onClick={() => setIsOpen(false)} className="hover:text-yellow-400 w-full md:w-auto py-2 md:py-0">
              🏠 {t("nav.home")}
            </Link>
            <Link href="/products" onClick={() => setIsOpen(false)} className="hover:text-yellow-400 w-full md:w-auto py-2 md:py-0">
              📦 {t("nav.products")}
            </Link>

            {role === "seller" ? (
              <>
                <Link href="/add-product" onClick={() => setIsOpen(false)} className="hover:text-yellow-400 w-full md:w-auto py-2 md:py-0">
                  ➕ {t("nav.addProduct")}
                </Link>
                <Link href="/my-products" onClick={() => setIsOpen(false)} className="hover:text-yellow-400 w-full md:w-auto py-2 md:py-0">
                  👤 {t("nav.myProducts")}
                </Link>
                <Link href="/orders" onClick={() => setIsOpen(false)} className="hover:text-yellow-400 w-full md:w-auto py-2 md:py-0">
                  📋 {t("nav.orders")}
                </Link>
                <Link href="/seller/returns" onClick={() => setIsOpen(false)} className="text-yellow-400 font-bold hover:text-yellow-300 w-full md:w-auto py-2 md:py-0">
                  🔄 {t("nav.returns")}
                </Link>
              </>
            ) : (
              <>
                <Link href="/cart" onClick={() => setIsOpen(false)} className="hover:text-yellow-400 w-full md:w-auto py-2 md:py-0">
                  🛒 {t("nav.cart")}
                </Link>
                <Link href="/wishlist" onClick={() => setIsOpen(false)} className="hover:text-yellow-400 w-full md:w-auto py-2 md:py-0">
                  ❤️ {t("nav.wishlist")}
                </Link>
                <Link href="/orders" onClick={() => setIsOpen(false)} className="hover:text-yellow-400 w-full md:w-auto py-2 md:py-0">
                  📋 {t("nav.orders")}
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="hidden md:flex justify-center gap-8 border-t border-gray-800 py-2 text-sm font-semibold bg-gray-950">
          <Link href="/" className="hover:text-yellow-400">{t("nav.home")}</Link>
          <Link href="/products" className="hover:text-yellow-400">{t("nav.products")}</Link>
          <Link href="/orders" className="hover:text-yellow-400">{t("nav.orders")}</Link>
          <Link href="/seller" className="hover:text-yellow-400">{t("nav.sellerDashboard")}</Link>
          <Link href="/cart" className="hover:text-yellow-400">{t("nav.cart")}</Link>
        </div>
      </nav>

      {showFeedback && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">{t("nav.sendFeedback")}</h2>
              <button onClick={closeFeedback} className="text-gray-500 hover:text-black text-xl">
                ✕
              </button>
            </div>
            <p className="text-sm text-gray-600 mb-4">{t("nav.feedbackHint")}</p>
            <textarea
              value={feedbackMsg}
              onChange={(e) => setFeedbackMsg(e.target.value)}
              placeholder={t("nav.feedbackPlaceholder")}
              className="w-full border p-3 rounded-lg text-black mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={4}
            />
            <button
              onClick={submitFeedback}
              disabled={submittingFeedback || !feedbackMsg.trim()}
              className={`w-full py-3 rounded-lg text-white font-bold transition ${
                submittingFeedback || !feedbackMsg.trim()
                  ? "bg-gray-400"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {submittingFeedback ? t("nav.sending") : t("nav.submitFeedback")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}