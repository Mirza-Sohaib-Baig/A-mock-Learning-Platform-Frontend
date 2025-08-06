import Image from "next/image";
import Link from "next/link";
import { NotFoundActions } from "./_components/not-found-actions";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-4">
      <div className="max-w-md w-full text-center space-y-8">
        {/* Logo */}
        <div className="flex justify-center">
          <Image
            src="/images/logo.png"
            alt="Steller LMS"
            width={140}
            height={29}
            className="mb-8"
          />
        </div>

        {/* 404 Illustration */}
        <div className="w-32 h-32 mx-auto bg-gradient-to-br from-blue-50 to-blue-100 rounded-full flex items-center justify-center mb-6">
          <div className="text-6xl font-bold text-blue-600">404</div>
        </div>

        {/* Content */}
        <div className="space-y-4">
          <h1 className="text-3xl font-bold text-gray-900">
            Page Not Found
          </h1>
          <p className="text-gray-600 text-lg">
            Sorry, we couldn't find the page you're looking for. It might have been moved, deleted, or you entered the wrong URL.
          </p>
        </div>

        {/* Action Buttons */}
        <NotFoundActions />

        {/* Help Links */}
        <div className="pt-6 text-sm text-gray-500">
          <p>
            Need help?{" "}
            <Link href="/signin" className="text-blue-600 hover:underline">
              Contact support
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
} 