import { ArrowRight, CircleChevronRight, Clock4, Settings } from "lucide-react";
import Link from "next/link";

export default function GetStartedPage() {
  return (
    <div className="flex flex-col gap-2 w-full h-full justify-center">
      <h1 className="text-3xl font-semibold">Welcome! Let's Get Started</h1>
      <p className="text-sm font-medium text-gray-500 mb-5">
        Choose how you'd like to begin your learning journey.
      </p>
      <div className="flex flex-col gap-5">
        <Link
          href="/signup/onboarding"
          className="block border border-input rounded-lg px-6 py-4 flex flex-col gap-4 text-left hover:shadow-md transition-all duration-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-linear-to-t from-indigo-400 to-primary rounded-full p-2">
                <Settings className="size-4 text-white" />
              </div>
              <h4 className="font-semibold text-gray-800 text-base">
                Personalize Your Profile
              </h4>
            </div>
            <div className="text-xs flex items-center gap-2 text-primary">
              <span>Start exploring immediately</span>
              <span className="text-white bg-primary rounded-full p-1">
                <ArrowRight className="size-3" />
              </span>
            </div>
          </div>
          <p className="text-sm text-gray-600">
            Answer a few quick questions about your career goals and educational
            background to get personalized course recommendations and a tailored
            learning experience.
          </p>
          <div className="flex items-center gap-2">
            <Clock4 className="size-4 text-gray-500" />
            <span className="text-xs text-gray-500">Take 2-3 minutes</span>
          </div>
        </Link>
        <Link
          href="/home"
          className="block border border-input rounded-lg px-6 py-4 flex flex-col gap-4 text-left hover:shadow-md transition-all duration-300"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-gray-200 rounded-full p-2">
                <CircleChevronRight className="size-4" />
              </div>
              <h4 className="font-semibold text-gray-800 text-base">
                Go to dashboard
              </h4>
            </div>
            <div className="text-xs flex items-center gap-2 text-primary">
              <span>Start exploring immediately</span>
              <span className="text-white bg-primary rounded-full p-1">
                <ArrowRight className="size-3" />
              </span>
            </div>
          </div>
          <p className="text-sm text-gray-600">
            Skip the setup for now and explore your learning dashboard. You can
            always personalize your profile later from your account settings.
          </p>
        </Link>
      </div>
    </div>
  );
}
