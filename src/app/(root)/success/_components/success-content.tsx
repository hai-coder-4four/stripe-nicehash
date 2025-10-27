"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

const SuccessContent = () => {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-lg text-center max-w-md">
        <div className="text-green-500 text-6xl mb-4">✓</div>
        <h1 className="text-3xl font-bold mb-4">Thanh toán thành công!</h1>
        <p className="text-gray-600 mb-6">Cảm ơn bạn đã mua hàng</p>
        <p className="text-sm text-gray-500 mb-6 wrap-break-word">
          Session ID: {sessionId}
        </p>
        <Link
          href="/"
          className="bg-blue-600 text-white py-2 px-6 rounded-lg hover:bg-blue-700"
        >
          Quay về trang chủ
        </Link>
      </div>
    </div>
  );
};

export default SuccessContent;
