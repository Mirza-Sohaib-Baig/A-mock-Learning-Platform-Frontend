"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";

const plans = [
  {
    name: "Free Tier",
    price: "$ 0/month",
    features: [
      "Hands on experience using the platform.",
      "3 Self-paced programs."
    ],
    cta: "Subscribe",
    isPrimary: true,
    bgColor: "bg-gradient-to-r from-[rgba(5,97,238,0.85)] to-[rgba(186,36,237,0.85)]",
    textColor: "text-white"
  },
  {
    name: "Core Tier",
    price: "$ 9.99/month",
    features: [
      "Self-paced coding programs: Full Stack,Python, Business Automation.",
      "Curriculum with lessons, quizzes, micro- certifications, and certifications.",
      "Flexible, individual-paced learning experience."
    ],
    cta: "Subscribe",
    isPrimary: false,
    bgColor: "bg-white",
    textColor: "text-black"
  }
];

export function PricingSection() {
  const [activeTab, setActiveTab] = useState("Monthly");

  return (
    <section className="w-full bg-gradient-to-b from-[rgba(5,97,238,0.05)] to-[rgba(186,36,237,0.05)] px-4 sm:px-6 lg:px-[140px] py-20">
      <div className="container mx-auto flex flex-col items-center gap-[58px] w-full max-w-[1198px]">
        {/* Section Header */}
        <div className="flex flex-col items-center gap-4 w-full">
          <h2 className="text-center text-2xl sm:text-3xl font-bold leading-normal text-black">
            Subscription Bundles
          </h2>
        </div>

        {/* Pricing Toggle */}
        <div className="relative w-full max-w-[446px] h-[58px]">
          <div className="w-full h-[58px] rounded-[63px] border border-gray-300 bg-white absolute top-0 left-0"></div>
          <div
            className={`w-40 h-[58px] rounded-[63px] bg-gradient-to-r from-[rgba(5,97,238,0.85)] to-[rgba(186,36,237,0.85)] absolute top-0 transition-transform duration-300 ${
              activeTab === "Monthly" ? "left-0" : "left-40"
            }`}
          ></div>

          <button
            onClick={() => setActiveTab("Monthly")}
            className={`absolute top-4 left-9 font-poppins text-lg font-semibold leading-[26px] tracking-[-0.734px] transition-colors ${
              activeTab === "Monthly" ? "text-white" : "text-black"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setActiveTab("Yearly")}
            className={`absolute top-4 left-[196px] font-poppins text-lg font-medium leading-[26px] tracking-[-0.734px] transition-colors ${
              activeTab === "Yearly" ? "text-white" : "text-black"
            }`}
          >
            Yearly
          </button>
          <div className="absolute top-4 left-[296px] font-poppins text-lg font-medium leading-[26px] tracking-[-0.734px] text-black">
            Coming Soon
          </div>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 justify-center items-center gap-[45px] w-full justify-items-center">
          {plans.map((plan, index) => (
            <Card
              key={index}
              className={`w-full max-w-[373px] h-[534px] rounded-[25px] shadow-lg ${plan.bgColor} ${plan.textColor} border-0`}
            >
              <CardContent className="flex flex-col p-6 h-full">
                <div className="flex flex-col gap-6 h-full">
                  {/* Plan Header */}
                  <div className="flex flex-col gap-2">
                    <h3 className={`text-2xl font-semibold leading-[112.5%] capitalize ${plan.textColor}`}>
                      <span className="font-bold">{plan.name}</span>
                    </h3>
                    <div className={`text-4xl font-bold leading-[112.5%] capitalize ${plan.textColor}`}>
                      <span className="font-['Manrope']">{plan.price}</span>
                    </div>
                    <p className={` font-normal leading-[27px] opacity-70 ${plan.textColor}`}>
                      This Includes:
                    </p>
                  </div>

                  {/* Features */}
                  <div className="flex flex-col gap-6 flex-1">
                    {plan.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-start gap-3">
                        <div className="flex w-7 h-7 items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className={`w-7 h-7 ${plan.isPrimary ? 'text-white' : 'text-black'}`} />
                        </div>
                        <p className={`text-sm font-normal leading-[140%] tracking-[-0.734px] ${plan.textColor}`}>
                          {feature}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* CTA Button */}
                  <Button
                    className={`w-full h-[62px] px-10 py-6 rounded-[50px] font-['Manrope'] text-xl font-bold leading-normal transition-opacity hover:opacity-90 ${
                      plan.isPrimary
                        ? 'bg-white text-transparent bg-clip-text bg-gradient-to-r from-[rgba(5,97,238,0.85)] to-[rgba(186,36,237,0.85)]'
                        : 'bg-gradient-to-r from-[rgba(5,97,238,0.85)] to-[rgba(186,36,237,0.85)] text-white'
                    }`}
                  >
                    {plan.isPrimary ? (
                      <span className="bg-gradient-to-r from-[rgba(5,97,238,0.85)] to-[rgba(186,36,237,0.85)] bg-clip-text text-transparent font-bold">
                        {plan.cta}
                      </span>
                    ) : (
                      plan.cta
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
