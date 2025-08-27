import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { PageContentTitle, PageWrapper } from "../_components/page-wrapper";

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
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-30">
                  Delete
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete
                    your account and remove all your data from our servers
                    including:
                    <ul className="list-disc list-inside mt-2 space-y-1">
                      <li>Your profile information</li>
                      <li>Course progress and certificates</li>
                      <li>Exam results and history</li>
                      <li>Learning preferences and goals</li>
                    </ul>
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                    Yes, delete my account
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
