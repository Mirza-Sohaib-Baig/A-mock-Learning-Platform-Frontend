"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { BadgeCheck } from "lucide-react";
import { useState } from "react";
import { plans, tabs } from "../mock-data";

export function PricingSection() {
  const [activeTab, setActiveTab] = useState("monthly");

  const handleTabChange = (value: string) => {
    setActiveTab(value);
  };

  return (
    <section className="w-full bg-gradient-to-b from-[rgba(5,97,238,0.05)] to-[rgba(186,36,237,0.05)] px-4 sm:px-6 lg:px-[140px] py-20">
      <div className="container mx-auto flex flex-col items-center gap-[58px] w-full max-w-[1198px]">
        {/* Section Header */}
        <div className="flex flex-col items-center gap-4 w-full">
          <h2 className="text-center text-2xl sm:text-3xl font-bold leading-normal text-black font-poppins">
            Subscription Bundles
          </h2>
        </div>

        <Tabs
          defaultValue={activeTab}
          onValueChange={handleTabChange}
          className="w-full flex flex-col items-center gap-[58px]"
        >
          {/* Pricing Toggle */}
          <TabsList className="h-[56px] bg-background rounded-full flex w-full max-w-[500px] border border-indigo-500 p-0">
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="rounded-full h-full font-poppins text-lg flex-1 font-medium data-[state=active]:bg-gradient-to-r data-[state=active]:from-[rgba(5,97,238,0.85)] data-[state=active]:to-[rgba(186,36,237,0.85)] data-[state=active]:text-white data-[state=inactive]:text-black border-0 data-[state=active]:shadow-none"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <div className="flex items-stretch gap-4 w-full justify-center">
            {plans
              .filter((plan) => plan.package.includes(activeTab))
              .map((plan, i) => (
                <Card
                  key={i}
                  className={cn(
                    "bg-background border-none shadow-lg w-full max-w-[400px] rounded-2xl text-base min-h-[530px]",
                    {
                      "bg-gradient text-background": plan.isPrimary,
                    }
                  )}
                >
                  <CardHeader>
                    <CardTitle
                      className={cn("text-xl mb-2", {
                        "text-background": plan.isPrimary,
                      })}
                    >
                      {plan.name}
                    </CardTitle>
                    <CardDescription
                      className={cn(
                        "text-3xl font-semibold text-gradient capitalize",
                        {
                          "text-background": plan.isPrimary,
                        }
                      )}
                    >
                      {plan.price}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="h-full">
                    <p>This Includes:</p>
                    <ul className={cn("mt-3 space-y-5")}>
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <div className="w-4 h-4 flex items-center justify-center mt-1">
                            <BadgeCheck className="w-4 h-4" />
                          </div>
                          <p>{feature}</p>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter>
                    <Button
                      className={cn(
                        "h-12 w-full text-base rounded-full bg-gradient hover:opacity-80",
                        {
                          "bg-background text-foreground hover:bg-background/95":
                            plan.isPrimary,
                        }
                      )}
                      size="lg"
                    >
                      <span
                        className={cn("text-background", {
                          "text-gradient": plan.isPrimary,
                        })}
                      >
                        {plan.cta}
                      </span>
                    </Button>
                  </CardFooter>
                </Card>
              ))}
          </div>
        </Tabs>
      </div>
    </section>
  );
}
