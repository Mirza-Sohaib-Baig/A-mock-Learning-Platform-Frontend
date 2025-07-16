import Image from "next/image";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-4 items-stretch container mx-auto py-6 min-h-screen">
      <div className="flex-1">{children}</div>
      <div className="flex-1 hidden lg:flex md:flex flex-col items-center relative">
        <div className="absolute inset-0 bg-linear-gradient rounded-lg p-6 opacity-25 h-full z-0" />
        <Image
          src="/images/auth-image.png"
          alt="AuthImage"
          className="pt-10"
          width={450}
          height={450}
        />
        <div className="text-center px-10">
          <h3 className="lg:text-3xl md:text-2xl text-xl font-semibold">
            Unlock Your Potential <br /> with Stellar Learn
          </h3>
          <p className="mt-4">
            Stellar-Learn bridges technology with education to simplify how you
            learn, teach, and administer. Enjoy a clutter-free interface, rich
            features, and real results — from the first click to final scores.
          </p>
        </div>
      </div>
    </div>
  );
}
