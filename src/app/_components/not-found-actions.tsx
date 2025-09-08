"use client";

import { Button } from "@/components/ui/button";
import { useUser } from "@/hooks/use-user";
import { ArrowLeft, Home } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

// Helper function to determine if user should be redirected to learner dashboard
const isLearnerRole = (roles: string[]): boolean => {
  const learnerRoles = ['learner', 'Learner', 'student', 'Student'];
  return roles.some(role => learnerRoles.includes(role));
};

export function NotFoundActions() {
  const router = useRouter();
  const user = useUser((state) => state.user);
  
  // Determine the home path based on user authentication and role
  const getHomePath = () => {
    if (!user) {
      return "/signin";
    }
    return isLearnerRole(user.roles) ? "/home" : "/admin";
  };

  return (
    <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
      <Button
        onClick={() => router.back()}
        variant="outline"
        className="flex items-center gap-2"
      >
        <ArrowLeft className="size-4" />
        Go Back
      </Button>
      
      <Link href={getHomePath()}>
        <Button className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white flex items-center gap-2">
          <Home className="size-4" />
          Go Home
        </Button>
      </Link>
    </div>
  );
} 