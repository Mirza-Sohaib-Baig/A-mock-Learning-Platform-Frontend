import { Button } from "@/components/ui/button";
import { PageContentTitle, PageWrapper } from "../_components/page-wrapper";
import { DeleteAccountButton } from "./_components/delete-account-button";

export default function AccountManagementPage() {
  return (
    <PageWrapper>
      <div className="space-y-8">
        {/* Pause Account Section */}
        <div className="space-y-4">
          <PageContentTitle>Pause Account</PageContentTitle>
          <div className="space-y-4">
            <p className="text-muted-foreground text-sm">
              Need some time off? You can temporarily hibernate your account.
              During this period
            </p>
            <Button variant="secondary" className="w-30">
              Pause
            </Button>
          </div>
        </div>

        {/* Delete Account Section */}
        <div className="space-y-4">
          <PageContentTitle>Delete Account</PageContentTitle>
          <div className="space-y-4">
            <p className="text-muted-foreground text-sm">
              Deleting your account will permanently erase all your data and
              account information.
            </p>
            <DeleteAccountButton />
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
