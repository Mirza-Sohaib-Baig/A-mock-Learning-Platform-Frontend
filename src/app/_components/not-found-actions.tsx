"use client";

import { Button } from "@/components/ui/button";
import { useUser } from "@/hooks/use-user";
import {
  isInstructorRole,
  isLearnerRole,
  isSuperadminRole,
} from "@/lib/role-utils";
import { ArrowLeft, Home } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BackButton } from "../(auth)/signup/_components/back-button";

export function NotFoundActions() {
  const router = useRouter();
  const user = useUser((state) => state.user);

  // Determine the home path based on user authentication and role
  const getHomePath = () => {
    if (!user) {
      return "/signin";
    }

    if (isLearnerRole(user.roles)) {
      return "/home";
    } else if (isSuperadminRole(user.roles)) {
      return "/admin";
    } else if (isInstructorRole(user.roles)) {
      return "/instructor/dashboard";
    } else {
      return "/admin";
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
      {/* <Button
        onClick={() => router.back()}
        variant="outline"
        className="flex items-center gap-2"
      >
        <ArrowLeft className="size-4" />
        Go Back
      </Button> */}

      <BackButton />

      <Link href={getHomePath()}>
        <Button className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white flex items-center gap-2">
          <Home className="size-4" />
          Go Home
        </Button>
      </Link>
    </div>
  );
}
