import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserCheck, BarChart3, Building } from "lucide-react";

const audiences = [
  {
    icon: UserCheck,
    title: "Learner & Career Changes",
    description: "Build job-ready skills in software development, AI, business automation, and workplace performance.",
    cta: "Start Learning Today",
    href: "/signup"
  },
  {
    icon: BarChart3,
    title: "Employers & Business Leaders",
    description: "Upskill teams, onboard new hires, and deliver custom training with real-time tracking and ROI reporting.",
    cta: "Transform Your Workforce",
    href: "/business"
  },
  {
    icon: Building,
    title: "Workforce Orgs & Colleges",
    description: "Deliver certification-based training that blends seamlessly with academic and workforce programs.",
    cta: "Partner with Us",
    href: "/partners"
  }
];

interface AudienceCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
  cta: string;
  href: string;
}

function AudienceCard({ icon: Icon, title, description, cta, href }: AudienceCardProps) {
  return (
    <Card className="flex flex-col items-center justify-center gap-6 p-8 w-full rounded-xl border border-[#E4E2E2] bg-white">
      <CardContent className="flex flex-col items-center gap-6 p-0">
        <div className="flex w-16 h-16 p-[6px] items-center justify-center gap-2.5 rounded-lg bg-gradient-to-br from-[#BA24ED] to-[#0561EE]">
          <Icon className="text-white" />
        </div>

        <div className="flex flex-col items-start gap-3 w-full">
          <h3 className="text-xl font-semibold leading-[140%] text-black text-center w-full">
            <span className="font-semibold">{title}</span>
          </h3>
          <p className="font-normal leading-[140%] text-[#4A4A4A] text-center w-full">
            {description}
          </p>
        </div>

        <Button
          variant="ghost"
          className="w-[189px] h-8 px-[30px] py-2.5 bg-transparent hover:bg-transparent  font-semibold leading-[140%] bg-gradient-to-r from-[rgba(5,97,238,0.85)] to-[rgba(186,36,237,0.85)] bg-clip-text text-transparent"
          asChild
        >
          <a href={href}>
            <span className="font-semibold">{cta}</span>
          </a>
        </Button>
      </CardContent>
    </Card>
  );
}

export function TargetAudience() {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-[140px] py-20">
      <div className="container mx-auto flex flex-col items-center gap-10">
        {/* Section Header */}
        <div className="flex flex-col items-center gap-4 w-full max-w-[993px]">
          <h2 className="w-full max-w-[791px] text-center text-2xl sm:text-3xl font-bold leading-normal text-black">
            Built for People and Organizations Driving Workforce Readiness
          </h2>
          <p className="w-full max-w-[650px] text-center  font-normal leading-[140%] text-[#4A4A4A]">
            Stellar-Learn serves learners, employers, and educational institutions with tailored training solutions
          </p>
        </div>

        {/* Audience Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-[21px] w-full justify-items-center">
          {audiences.map((audience, index) => (
            <AudienceCard key={index} {...audience} />
          ))}
        </div>
      </div>
    </section>
  );
}
