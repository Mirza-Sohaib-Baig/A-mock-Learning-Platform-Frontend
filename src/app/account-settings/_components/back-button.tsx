"use client";

import { Button } from "@/components/ui/button";
import { useUser } from "@/hooks/use-user";
import { ArrowLeftIcon } from "lucide-react";
import { useRouter } from "next/navigation";

export function BackButton() {
  const router = useRouter();
  const user = useUser((state) => state.user);

  // Check if user is admin (same logic as user-information page)
  const learnerRoles = ["Learner", "Student", "learner", "student"];
  const isAdmin = user ? !learnerRoles.some(role => user.roles.includes(role)) : false;

  const handleBackNavigation = () => {
    if (isAdmin) {
      router.push("/admin");
    } else {
      router.push("/home");
    }
  };

  return (
    <Button
      variant="ghost"
      onClick={handleBackNavigation}
      className="text-muted-foreground"
    >
      <ArrowLeftIcon className="size-4" />
      Back to home
    </Button>
  );
}
