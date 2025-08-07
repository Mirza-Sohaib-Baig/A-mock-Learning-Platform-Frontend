import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sparkles,
  Target,
  Award,
  GraduationCap,
  Shield,
  Building2,
} from "lucide-react";

const topFeatures = [
  {
    icon: Sparkles,
    badge: "AI & Automation",
    title: "AI-Powered Course Designs",
    description:
      "Intelligent course creation and optimization using advanced AI algorithms.",
  },
  {
    icon: Target,
    badge: "Career Development",
    title: "Role-Based Learning Paths",
    description:
      "Structured career paths tailored to specific roles and industries.",
  },
  {
    icon: Building2,
    badge: "Business Skills",
    title: "AI-Powered Exam Designs",
    description:
      "Adaptive assessment creation with personalized difficulty and feedback.",
  },
];

const bottomFeatures = [
  {
    icon: Award,
    badge: "Certification",
    title: "Certification Exam Support",
    description:
      "Comprehensive preparation for industry-recognized certifications.",
  },
  {
    icon: GraduationCap,
    badge: "Practical Experience",
    title: "Work-Based Learning Integration",
    description:
      "Connect learning with real-world experience through apprenticeships and internships.",
  },
  {
    icon: Shield,
    badge: "Team Development",
    title: "Real-Time Analytics",
    description:
      "Advanced tracking and reporting for learner progress and ROI measurement.",
  },
];

interface FeatureCardProps {
  icon: React.ElementType;
  badge: string;
  title: string;
  description: string;
}

function FeatureCard({
  icon: Icon,
  badge,
  title,
  description,
}: FeatureCardProps) {
  return (
    <Card className="flex flex-col items-center gap-6 bg-white border-none shadow-none">
      <CardContent className="flex flex-col items-center gap-6 w-full">
        <Badge
          variant="secondary"
          className="px-3 py-1 rounded-[15px] bg-gradient-to-r from-[rgba(5,97,238,0.07)] to-[rgba(186,36,237,0.07)] border-0"
        >
          <span className="bg-gradient-to-r from-[rgba(5,97,238,0.85)] to-[rgba(186,36,237,0.85)] bg-clip-text text-transparent text-sm font-normal leading-[140%]">
            {badge}
          </span>
        </Badge>

        <div className="flex flex-col items-center gap-4 w-full">
          <Icon className="w-8 h-8 text-indigo-500" strokeWidth={1.5} />

          <h3 className="text-xl font-semibold text-black text-center">
            <span>{title}</span>
          </h3>

          <p className="text-[#4A4A4A] text-center w-full">{description}</p>

          <Button
            className="bg-gradient-to-r from-[rgba(5,97,238,0.85)] to-[rgba(186,36,237,0.85)] text-white hover:opacity-90 transition-opacity"
            size="lg"
          >
            Learn More
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function FeatureSpotlight() {
  return (
    <section className="w-full bg-gradient-to-b from-[rgba(5,97,238,0.05)] to-[rgba(186,36,237,0.05)] px-4 sm:px-6 lg:px-[140px] py-20">
      <div className="container mx-auto flex flex-col items-center gap-10">
        {/* Section Header */}
        <div className="flex flex-col items-center gap-2 w-full max-w-[650px]">
          <h2 className="text-center text-2xl sm:text-3xl font-bold leading-normal text-black">
            Feature Spotlight
          </h2>
          <p className="text-center  font-normal leading-[140%] text-[#4A4A4A] w-full">
            Cutting-edge learning features designed for modern workforce
            development.
          </p>
        </div>

        {/* Features Grid */}
        <div className="flex flex-col gap-[17px] w-full">
          {/* Top Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {topFeatures.map((feature, index) => (
              <FeatureCard key={index} {...feature} />
            ))}
          </div>

          {/* Bottom Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-[22px]">
            {bottomFeatures.map((feature, index) => (
              <FeatureCard key={index + 3} {...feature} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
