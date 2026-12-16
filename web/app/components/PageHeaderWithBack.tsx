"use client";

import { usePathname } from "next/navigation";

export default function PageHeaderWithBack() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  const goBack = () => {
    if (window.history.length > 1) window.history.back();
    else window.location.href = "/";
  };

  return (
    <div className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b px-4 py-2 flex items-center">
      <button
        onClick={goBack}
        className="bg-gray-100 hover:bg-gray-200 border px-3 py-1 rounded-lg text-sm font-bold"
      >
        ← Back
      </button>
    </div>
  );
}