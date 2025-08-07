"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-white">
      <div className="container mx-auto px-4 sm:px-6 lg:px-[138px]">
        <div className="flex h-[86px] items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0">
            <Image
              src="/images/logo.png"
              alt="Stellar"
              width={134}
              height={27}
              className="h-[27px] w-[134px]"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link href="/courses" className=" font-normal text-black hover:text-gray-600 transition-colors">
              Course
            </Link>
            <Link href="/business" className=" font-normal text-black hover:text-gray-600 transition-colors">
              For Business
            </Link>
            <Link href="/about" className=" font-normal text-black hover:text-gray-600 transition-colors">
              About Us
            </Link>
            <Link href="/contact" className=" font-normal text-black hover:text-gray-600 transition-colors">
              Contact Us
            </Link>
          </nav>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <Link
              href="/signin"
              className="font-normal text-[#333333] hover:text-gray-600 transition-colors"
            >
              <Button variant='ghost' size='lg'>
                Sign In
              </Button>
            </Link>
            <Link href="/signup">
              <Button
                className="bg-gradient-to-r from-[rgba(5,97,238,0.85)] to-[rgba(186,36,237,0.85)] text-white hover:opacity-90 transition-opacity"
                size='lg'
              >
                Register
              </Button>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden border-t border-border bg-white">
            <nav className="flex flex-col space-y-4 py-4">
              <Link
                href="/courses"
                className=" font-normal text-black hover:text-gray-600 transition-colors px-4"
                onClick={() => setIsMenuOpen(false)}
              >
                Course
              </Link>
              <Link
                href="/business"
                className=" font-normal text-black hover:text-gray-600 transition-colors px-4"
                onClick={() => setIsMenuOpen(false)}
              >
                For Business
              </Link>
              <Link
                href="/about"
                className=" font-normal text-black hover:text-gray-600 transition-colors px-4"
                onClick={() => setIsMenuOpen(false)}
              >
                About Us
              </Link>
              <Link
                href="/contact"
                className=" font-normal text-black hover:text-gray-600 transition-colors px-4"
                onClick={() => setIsMenuOpen(false)}
              >
                Contact Us
              </Link>
              <div className="flex flex-col space-y-3 px-4 pt-4 border-t border-border">
                <Link
                  href="/signin"
                  className="font-normal text-[#333333] hover:text-gray-600 transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Sign In
                </Link>
                <Link href="/signup" onClick={() => setIsMenuOpen(false)}>
                  <Button
                    className="w-full h-9 px-[19px] py-[9px] rounded bg-gradient-to-r from-[rgba(5,97,238,0.85)] to-[rgba(186,36,237,0.85)] text-white  font-normal hover:opacity-90 transition-opacity"
                  >
                    Register
                  </Button>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
