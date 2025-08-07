import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StatisticsCounter } from "./statistics-counter";

export function HeroSection() {
  return (
    <section className="relative w-full bg-gradient-to-b from-[rgba(5,97,238,0.05)] to-[rgba(186,36,237,0.05)] px-4 sm:px-6 lg:px-[140px] py-16 lg:py-[92px] pb-20 lg:pb-[112px]">
      <div className="container mx-auto flex flex-col items-center gap-16 lg:gap-[123px]">
        {/* Hero Content */}
        <div className="flex flex-col items-center gap-10 w-full max-w-[968px]">
          {/* Badge */}
          <div className="flex items-center justify-center gap-[5px] rounded-full bg-white px-5 py-2">
            <div className="font-normal bg-gradient-to-r from-[rgba(5,97,238,0.85)] to-[rgba(186,36,237,0.85)] bg-clip-text text-transparent text-center">
              The Career Accelerator for a Changing World
            </div>
          </div>

          {/* Main Heading and Description */}
          <div className="flex flex-col items-center gap-8 w-full">
            <h1 className="text-center text-4xl sm:text-5xl lg:text-6xl font-bold leading-none text-black">
              <span className="bg-gradient-to-r from-[rgba(5,97,238,0.85)] to-[rgba(186,36,237,0.85)] bg-clip-text text-transparent">
                Stellar-Learn:
              </span>
              <span> </span>
              <span className="text-black">The</span>
              <span> Workforce Training Platform </span>
              <span className="text-black">for a Modern Economy</span>
            </h1>

            <p className="w-full max-w-[650px] text-center  font-normal leading-[140%] text-[#4A4A4A]">
              Train with us or train your workforce. Stellar-Learn powers
              skill-based learning in coding, automation, AI, and team
              resilience.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
              <Link href="/signup">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-[rgba(5,97,238,0.85)] to-[rgba(186,36,237,0.85)] text-white  font-semibold hover:opacity-90 transition-opacity w-full sm:w-auto"
                >
                  Begin Your Learning Journey
                </Button>
              </Link>
              <Link href="/business">
                <Button
                  variant="outline"
                  size="lg"
                  className="border border-[#BA24ED] bg-transparent  font-semibold bg-gradient-to-r from-[rgba(5,97,238,0.85)] to-[rgba(186,36,237,0.85)] bg-clip-text text-transparent hover:bg-gray-50 transition-colors w-full sm:w-auto"
                >
                  Use Stellar-Learn at Your Organization
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="w-full flex justify-center">
          <StatisticsCounter />
        </div>
      </div>
    </section>
  );
}
