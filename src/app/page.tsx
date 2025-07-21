import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
    <div className="container mx-auto py-2">
      <h1 className="text-2xl font-bold">Landing page</h1>
      <Link href="/signin">
        <Button variant="secondary">Sign in</Button>
      </Link>
    </div>
  );
}
