import Image from "next/image";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white">
      <div className="flex h-screen max-w-[1440px] mx-auto">
        {/* Left side - Auth Forms */}
        <div className="flex-1 flex flex-col justify-center px-12 max-w-[741px]">
          {children}
        </div>

        {/* Right side - Promotional Content */}
        <div className="w-[680px] relative bg-white hidden lg:block">
          {/* Background Gradient Overlay */}
          <div className="absolute inset-0 rounded-[10px] opacity-15 bg-gradient-to-br from-[rgba(21,91,233,0.70)] via-[rgba(21,91,233,0.70)] to-[rgba(189,35,239,0.70)]" />

          {/* Main Image */}
          <div className="absolute top-0 left-[88px]">
            <Image
              src="https://api.builder.io/api/v1/image/assets/TEMP/7985c7a42e9719787da64fb0ba06ba8b960c038c?width=1016"
              alt="Learning illustration"
              width={508}
              height={508}
              className="w-[508px] h-[508px] mix-blend-multiply"
            />
          </div>

          {/* Main Heading */}
          <div className="absolute top-[517px] left-[116px] w-[449px]">
            <h2 className="text-[35px] font-bold text-black leading-[48px] text-center">
              Unlock Your Potential with Stellar Learn
            </h2>
          </div>

          {/* Description */}
          <div className="absolute top-[636px] left-[90px] w-[501px]">
            <p className="text-[13px] font-normal text-[#666] leading-[19px] text-center">
              Stellar-Learn bridges technology with education to simplify how
              you learn, teach, and administer. Enjoy a clutter-free interface,
              rich features, and real results — from the first click to final
              scores.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
