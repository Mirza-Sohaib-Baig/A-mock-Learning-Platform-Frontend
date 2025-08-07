import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GraduationCap, FileText, CheckCircle } from "lucide-react";

const processes = [
  {
    icon: GraduationCap,
    title: "For Individual Learners (B2C)",
    steps: [
      "Enroll in a course",
      "Learn flexibly through videos, projects, and coaching",
      "Earn credentials that matter to employers"
    ],
    cta: "Start Learning Today",
    href: "/signup"
  },
  {
    icon: FileText,
    title: "For Organizations (B2B)",
    steps: [
      "License the platform",
      "Use your own content or ours",
      "Track, report, and scale workforce training"
    ],
    cta: "Schedule a Demo",
    href: "/demo"
  }
];

interface ProcessCardProps {
  icon: React.ElementType;
  title: string;
  steps: string[];
  cta: string;
  href: string;
}

function ProcessCard({ icon: Icon, title, steps, cta, href }: ProcessCardProps) {
  return (
    <Card className="flex flex-col items-start gap-2 p-6 w-full shadow-none bg-gradient-to-b from-[rgba(5,97,238,0.07)] to-[rgba(186,36,237,0.07)]">
      <CardContent className="flex flex-col items-start gap-6 p-0 w-full">
        <div className="flex w-12 h-12 p-3 items-center gap-2 rounded-lg bg-white">
          <Icon className="text-indigo-500" />
        </div>

        <div className="flex flex-col items-start gap-5 w-full">
          <div className="flex flex-col items-start gap-5 w-full">
            <h3 className="text-xl font-semibold leading-[140%] text-black w-full">
              <span className="font-semibold">{title}</span>
            </h3>

            <div className="flex flex-col items-start gap-[13px] w-full">
              {steps.map((step, index) => (
                <div key={index} className="flex items-start gap-[17px] w-full">
                  <CheckCircle className="w-[18px] h-[18px] text-[#4A4A4A] flex-shrink-0 mt-0.5" />
                  <p className="font-normal leading-[140%] text-[#4A4A4A]">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <Button
            className="bg-gradient-to-r from-[rgba(5,97,238,0.85)] to-[rgba(186,36,237,0.85)] text-white hover:opacity-90 transition-opacity"
            asChild
            size="lg"
          >
            <a href={href}>{cta}</a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function HowItWorks() {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-[140px] py-20 bg-primary-foreground">
      <div className="container mx-auto flex flex-col items-center gap-10">
        {/* Section Header */}
        <div className="flex flex-col items-center gap-4 w-full max-w-[518px]">
          <h2 className="text-center text-2xl sm:text-3xl font-bold leading-normal text-black">
            How It Works
          </h2>
          <p className="text-center  font-normal leading-[140%] text-[#4A4A4A] w-full">
            Whether you're an individual learner or an organization, we've designed pathways for success.
          </p>
        </div>

        {/* Process Cards */}
        <div className="flex flex-col lg:flex-row items-stretch gap-5 w-full">
          {processes.map((process, index) => (
            <ProcessCard key={index} {...process} />
          ))}
        </div>
      </div>
    </section>
  );
}
