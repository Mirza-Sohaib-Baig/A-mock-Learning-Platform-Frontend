import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building2, Shield, Sparkles, Monitor } from "lucide-react";

const courses = [
  {
    icon: Building2,
    badge: "Business Skills",
    title: "Microsoft 365 & Business Automation",
    description:
      "Streamline workflows and boost productivity with modern tools.",
  },
  {
    icon: Shield,
    badge: "Team Development",
    title: "Team Health & Psychological Safety",
    description:
      "Build resilient teams with evidence-based soft skills training.",
  },
  {
    icon: Sparkles,
    badge: "AI & Automation",
    title: "AI-Powered Prompt Engineering",
    description:
      "Master advanced AI and prompt engineering for business automation.",
  },
  {
    icon: Monitor,
    badge: "Technical Skills",
    title: "Software Development Bootcamp",
    description:
      "Comprehensive coding bootcamp with real-world project experience.",
  },
];

interface CourseCardProps {
  icon: React.ElementType;
  badge: string;
  title: string;
  description: string;
}

function CourseCard({
  icon: Icon,
  badge,
  title,
  description,
}: CourseCardProps) {
  return (
    <Card className="shadow-none">
      <CardContent className="space-y-8">
        <div className="flex items-center justify-between">
          <Icon className="w-7 h-7 text-indigo-500" strokeWidth={1.5} />
          <Badge
            variant="secondary"
            className="px-3 py-1 rounded-[15px] bg-gradient-to-r from-[rgba(5,97,238,0.07)] to-[rgba(186,36,237,0.07)] border-0 self-end"
          >
            <span className="bg-gradient-to-r from-[rgba(5,97,238,0.85)] to-[rgba(186,36,237,0.85)] bg-clip-text text-transparent">
              {badge}
            </span>
          </Badge>
        </div>

        <div className="flex flex-col items-start gap-5 w-full flex-1">
          <h3 className="text-xl font-semibold text-black">
            <span className="font-semibold">{title}</span>
          </h3>

          <p className="text-[#4A4A4A] w-full flex-1">{description}</p>

          <Button
            size="lg"
            className="bg-gradient-to-r from-[rgba(5,97,238,0.85)] to-[rgba(186,36,237,0.85)] text-white hover:opacity-90 transition-opacity"
          >
            Enroll Now
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function CourseSpotlight() {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-[140px] py-20">
      <div className="container mx-auto flex flex-col items-center gap-[42px]">
        {/* Section Header */}
        <div className="flex flex-col items-center gap-2 w-full max-w-[650px]">
          <h2 className="text-center text-2xl sm:text-3xl font-bold leading-normal text-black">
            Course Spotlight
          </h2>
          <p className="text-center  font-normal leading-[140%] text-[#4A4A4A] w-full">
            Featured courses designed for modern workforce development.
          </p>
        </div>

        {/* Courses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-[21px]">
          {courses.map((course, index) => (
            <CourseCard key={index} {...course} />
          ))}
        </div>
      </div>
    </section>
  );
}
