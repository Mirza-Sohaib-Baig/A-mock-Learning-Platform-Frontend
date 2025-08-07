"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { Instagram, Linkedin, Twitter, Youtube } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import * as z from "zod";

const footerLinks = [
  "Privacy Policy",
  "Refund Policy",
  "Grievance Policy",
  "Contact Us",
  "Our Impact",
  "About",
  "Blog",
  "Philanthropy",
  "SMS Opt In",
];

// Zod schema for newsletter signup form
const newsletterSignupSchema = z.object({
  firstName: z
    .string()
    .min(1, "First name is required")
    .max(50, "First name must be less than 50 characters"),
  lastName: z
    .string()
    .min(1, "Last name is required")
    .max(50, "Last name must be less than 50 characters"),
  email: z
    .string()
    .email("Please enter a valid email address")
    .min(1, "Email is required"),
});

type NewsletterSignupForm = z.infer<typeof newsletterSignupSchema>;

export function Footer() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<NewsletterSignupForm>({
    resolver: zodResolver(newsletterSignupSchema),
  });

  const onSubmit = async (data: NewsletterSignupForm) => {
    try {
      // Handle form submission
      console.log("Newsletter signup data:", data);

      // Here you would typically make an API call to subscribe the user
      // await subscribeToNewsletter(data);

      // Reset form on successful submission
      reset();

      // You could also show a success message here
      alert("Thank you for subscribing to our newsletter!");
    } catch (error) {
      console.error("Error subscribing to newsletter:", error);
      // Handle error (show error message, etc.)
    }
  };

  return (
    <footer className="w-full bg-gradient-to-b from-[rgba(5,97,238,0.05)] to-[rgba(186,36,237,0.05)] px-4 sm:px-6 lg:px-[140px] py-14">
      <div className="container mx-auto">
        <div className="flex flex-col lg:flex-row items-start lg:justify-between gap-8 lg:gap-[112px] w-full">
          {/* Company Info */}
          <div className="flex flex-col items-start gap-6 w-full max-w-[360px]">
            <div className="flex items-center gap-[17px]">
              <Image
                src="https://api.builder.io/api/v1/image/assets/TEMP/c5d8089c70bdd8233cfb1c511a43971210ead88b?width=202"
                alt="EOS Logo"
                width={101}
                height={59}
                className="w-[101px] h-[59px]"
              />
              <Image
                src="https://api.builder.io/api/v1/image/assets/TEMP/f74b9992e95ac9f68f979836d28bbabe905e1601?width=138"
                alt="WBE Logo"
                width={69}
                height={68}
                className="w-[69px] h-[68px]"
              />
            </div>

            <div className="flex flex-col items-start gap-4 w-full">
              <p className=" font-normal leading-[140%] text-[#4A4A4A] w-full">
                Nebula Professional Development Academy
              </p>
              <p className=" font-normal leading-[140%] text-[#4A4A4A]">
                300 Great Oaks Blvd, Albany NY 12203 Phone: 631-468-7477
              </p>
              <p className=" font-normal leading-[140%] text-[#4A4A4A] w-full">
                Fax: 833-263-2737
              </p>
              <p className=" font-normal leading-[140%] text-[#4A4A4A] w-full">
                Email: Succeed@nebulaacademy.com
              </p>
            </div>
          </div>

          {/* Footer Links */}
          <div className="flex flex-col items-start gap-3 w-full lg:w-[139px]">
            {footerLinks.map((link, index) => (
              <Link
                key={index}
                href={`/${link.toLowerCase().replace(/\s+/g, "-")}`}
                className=" font-normal leading-[140%] text-[#4A4A4A] underline hover:text-gray-600 transition-colors w-full"
              >
                {link}
              </Link>
            ))}
          </div>

          {/* Newsletter Signup */}
          <Card className="w-full max-w-[436px] p-6 rounded-xl bg-white border-0">
            <CardContent className="flex flex-col items-start gap-6 p-0">
              <div className="flex flex-col items-start gap-2 w-full">
                <h3 className="text-[28px] font-semibold leading-[140%] text-black w-full">
                  <span className="font-bold">Join our Mailing List</span>
                </h3>
                <p className=" font-normal leading-[140%] text-[#4A4A4A] w-full">
                  Sign up with your email address to receive news and updates
                  regarding our program offerings.
                </p>
              </div>

              <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex flex-col items-start gap-3 w-full"
              >
                <div className="w-full">
                  <Input
                    placeholder="First Name"
                    {...register("firstName")}
                    className={`h-12 px-[19px] py-3 rounded-lg border text-xs font-normal leading-[140%] w-full ${
                      errors.firstName
                        ? "border-red-500 text-red-500"
                        : "border-[#CDCDCD] text-[#CDCDCD]"
                    }`}
                  />
                  {errors.firstName && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.firstName.message}
                    </p>
                  )}
                </div>

                <div className="w-full">
                  <Input
                    placeholder="Last Name"
                    {...register("lastName")}
                    className={`h-12 px-[19px] py-3 rounded-lg border text-xs font-normal leading-[140%] w-full ${
                      errors.lastName
                        ? "border-red-500 text-red-500"
                        : "border-[#CDCDCD] text-[#CDCDCD]"
                    }`}
                  />
                  {errors.lastName && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.lastName.message}
                    </p>
                  )}
                </div>

                <div className="w-full">
                  <Input
                    type="email"
                    placeholder="Email Address"
                    {...register("email")}
                    className={`h-12 px-[19px] py-3 rounded-lg border text-xs font-normal leading-[140%] w-full ${
                      errors.email
                        ? "border-red-500 text-red-500"
                        : "border-[#CDCDCD] text-[#CDCDCD]"
                    }`}
                  />
                  {errors.email && (
                    <p className="text-red-500 text-xs mt-1">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  size="lg"
                  className="rounded-lg bg-gradient text-white hover:opacity-90 transition-opacity"
                >
                  {isSubmitting ? "Signing..." : "Sign Up"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Section */}
        <div className="flex flex-col lg:flex-row justify-between items-center mt-12 pt-6 border-t border-gray-200 gap-6">
          <p className="text-[22px] font-normal leading-[112.5%] capitalize text-black">
            <span className="font-['Manrope']">powered by nebula academy</span>
          </p>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="icon"
              className="w-12 h-12 p-2.5 rounded-xl border border-[#155BE9] bg-white hover:bg-gray-50"
              asChild
            >
              <a href="#" aria-label="Twitter">
                <Twitter className="w-6 h-6 text-black" />
              </a>
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="w-12 h-12 p-2.5 rounded-xl border border-[#155BE9] bg-white hover:bg-gray-50"
              asChild
            >
              <a href="#" aria-label="LinkedIn">
                <Linkedin className="w-6 h-6 text-[#0076B2]" />
              </a>
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="w-12 h-12 p-2.5 rounded-xl border border-[#155BE9] bg-white hover:bg-gray-50"
              asChild
            >
              <a href="#" aria-label="Instagram">
                <Instagram className="w-5 h-5 text-black" />
              </a>
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="w-12 h-12 p-2.5 rounded-xl border border-[#155BE9] bg-white hover:bg-gray-50"
              asChild
            >
              <a href="#" aria-label="YouTube">
                <Youtube className="w-[25px] h-[18px] text-[#FF0000]" />
              </a>
            </Button>
          </div>
        </div>
      </div>
    </footer>
  );
}
