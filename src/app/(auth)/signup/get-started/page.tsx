import { CircleChevronRight, Settings } from "lucide-react";
import { LinkCard } from "../_components/link-card";
import Link from "next/link";

export default function GetStartedPage() {
  return (
    <div className="flex flex-col gap-2 w-full h-full justify-center">
      <h1 className="text-3xl font-semibold">Welcome! Let's Get Started</h1>
      <p className="text-sm font-medium text-gray-500 mb-5">
        Choose how you'd like to begin your learning journey.
      </p>
      <div className="flex flex-col gap-5">
        <LinkCard
          href="/signup/onboarding"
          title="Personalize Your Profile"
          description="Answer a few quick questions about your career goals and educational background to get personalized course recommendations and a tailored learning experience."
          linkText="Start now"
          time="Take 2-3 minutes"
          icon={
            <div className="bg-linear-to-t from-indigo-400 to-primary rounded-full p-2">
              <Settings className="size-4 text-white" />
            </div>
          }
        />
        <LinkCard
          href="/home"
          title="Go to dashboard"
          description="Skip the setup for now and explore your learning dashboard. You can always personalize your profile later from your account settings."
          linkText="Start exploring immediately"
          icon={
            <div className="bg-gray-200 rounded-full p-2">
              <CircleChevronRight className="size-4" />
            </div>
          }
        />
      </div>
    </div>
  );
}
