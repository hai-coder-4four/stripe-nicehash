import Link from "next/link";

const CancelPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-lg text-center max-w-md">
        <div className="text-red-500 text-6xl mb-4">✗</div>
        <h1 className="text-3xl font-bold mb-4">Thanh toán đã hủy</h1>
        <p className="text-gray-600 mb-6">
          Bạn đã hủy thanh toán. Không có khoản phí nào được tính.
        </p>
        <Link
          href="/"
          className="bg-blue-600 text-white py-2 px-6 rounded-lg hover:bg-blue-700"
        >
          Thử lại
        </Link>
      </div>
    </div>
  );
};

export default CancelPage;
