import { redirect } from "next/navigation";

/**
 * @description
 * Account Settings Page for students or learners
 */
export default function AccountSettingsPage() {
  return redirect("/account-settings/user-information");
}
