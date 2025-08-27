import { GoogleDrive } from "@/components/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import { FaLinkedinIn } from "react-icons/fa";
import { GiEarthAmerica } from "react-icons/gi";
import { AccountInfoModal } from "../_components/account-info-modal";
import { InfoCard, InfoCardContent } from "../_components/info-card";
import { PageContentTitle, PageWrapper } from "../_components/page-wrapper";

export default function UserInformationPage() {
  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-2">
        <PageContentTitle>Account Information</PageContentTitle>
        <AccountInfoModal
          defaultValues={{
            email: "shadcn@gmail.com",
            username: "shadcnuser",
            timezone: "UTC-7",
            phoneNumber: "+1234567890",
          }}
        />
      </div>
      <InfoCard>
        <InfoCardContent className="flex items-center gap-4">
          <Avatar className="size-14">
            <AvatarImage src="https://github.com/shadcn.png" />
            <AvatarFallback>SN</AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <p className="text-sm font-medium">Profile Picture</p>
            <p className="text-sm text-muted-foreground">
              JPEG, GIF or PNG, 1MB max.
            </p>
          </div>
        </InfoCardContent>
        <InfoCardContent className="space-y-1">
          <p className="text-sm font-medium">Email Address</p>
          <p className="text-sm text-muted-foreground">shadcn@gmail.com</p>
        </InfoCardContent>
        <InfoCardContent className="space-y-1">
          <p className="text-sm font-medium">Username</p>
          <p className="text-sm text-muted-foreground">shadcnuser</p>
        </InfoCardContent>
        <InfoCardContent className="space-y-1">
          <p className="text-sm font-medium">Time Zone</p>
          <p className="text-sm text-muted-foreground">Los Angeles (GMT -7)</p>
        </InfoCardContent>
        <InfoCardContent className="space-y-1">
          <p className="text-sm font-medium">Phone Number</p>
          <p className="text-sm text-muted-foreground">+1 234 567 890</p>
        </InfoCardContent>
      </InfoCard>
      <div className="flex items-center justify-between mb-2 mt-4">
        <PageContentTitle>Profile Information</PageContentTitle>
        <Button size="sm" variant="ghost">
          <Pencil /> Edit
        </Button>
      </div>
      <InfoCard>
        <InfoCardContent className="flex items-center gap-4 justify-between">
          <div className="flex items-center gap-2">
            <div className="size-7 rounded-full bg-[#0575B3] flex items-center justify-center">
              <FaLinkedinIn className="size-4 text-white" />
            </div>
            <p>LinkedIn</p>
          </div>
          <p>https://www.linkedin.com/in/shadcn</p>
        </InfoCardContent>
        <InfoCardContent className="flex items-center gap-4 justify-between">
          <div className="flex items-center gap-2">
            <div className="size-7 rounded-full flex items-center justify-center">
              <GiEarthAmerica className="size-7 text-[#E58310]" />
            </div>
            <p>Website</p>
          </div>
          <p>https://www.example.com</p>
        </InfoCardContent>
        <InfoCardContent className="flex items-center gap-4 justify-between">
          <div className="flex items-center gap-2">
            <div className="size-7 rounded-full flex items-center justify-center">
              <GoogleDrive size={24} />
            </div>
            <p>Portfolio</p>
          </div>
          <p>https://www.portfolio.com</p>
        </InfoCardContent>
      </InfoCard>
    </PageWrapper>
  );
}
