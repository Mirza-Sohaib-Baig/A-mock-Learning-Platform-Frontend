import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function SignupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen max-w-[1440px] mx-auto">
      {/* Left side - Auth Forms */}
      <div className="w-[680px] relative bg-white hidden lg:block p-6">
        {/* Background Gradient Overlay */}
        <div className="absolute inset-6 rounded-[10px] opacity-15 bg-gradient-to-br from-[rgba(21,91,233,0.70)] via-[rgba(21,91,233,0.70)] to-[rgba(189,35,239,0.70)]" />

        {/* Content Container with proper spacing */}
        <div className="relative h-full flex flex-col items-center justify-center space-y-8 px-12 py-8">
          {/* Main Image */}
          <div className="flex-shrink-0">
            <Image
              src="https://api.builder.io/api/v1/image/assets/TEMP/7985c7a42e9719787da64fb0ba06ba8b960c038c?width=1016"
              alt="Learning illustration"
              width={508}
              height={508}
              className="w-[400px] h-[400px] mix-blend-multiply"
            />
          </div>

          {/* Main Heading */}
          <div className="text-center space-y-4">
            <h2 className="text-[35px] font-bold text-black leading-[48px] max-w-[449px]">
              Unlock Your Potential with Stellar Learn
            </h2>

            {/* Description */}
            <p className="text-[13px] font-normal text-[#666] leading-[19px] max-w-[501px]">
              Stellar-Learn bridges technology with education to simplify how
              you learn, teach, and administer. Enjoy a clutter-free interface,
              rich features, and real results — from the first click to final
              scores.
            </p>
          </div>
        </div>
      </div>
      {/* Right side - Promotional Content */}
      <div className="flex-1 flex flex-col justify-center px-12 py-8 max-w-[741px]">
        <header className="flex items-center justify-start">
          <Link href="/signin">
            <Button variant="ghost">
              <ArrowLeftIcon className="size-4" />
              <span>Back</span>
            </Button>
          </Link>
        </header>
        <div className="w-full h-full">{children}</div>
      </div>
    </div>
  );
}
