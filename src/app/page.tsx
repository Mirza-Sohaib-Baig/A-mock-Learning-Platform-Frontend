import { redirect } from "next/navigation";

export default function RootRedirect() {
  // Server-side redirect to the signin page
  redirect("/signin");
}
