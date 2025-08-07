import { Card, CardContent } from "@/components/ui/card";
import { Target, Brain, Zap, Award, TrendingUp } from "lucide-react";

const features = [
  {
    icon: Target,
    title: "Skills-First Design",
    description: "Courses focus on real-world outcomes in tech, business, and soft skills."
  },
  {
    icon: Brain,
    title: "Rooted in Cognitive Science",
    description: "Neuroscience-based learning structures that boost retention and performance."
  },
  {
    icon: Zap,
    title: "Flexible & Scalable",
    description: "Deliver your own training or use ours. White-label options available."
  },
  {
    icon: Award,
    title: "Backed by Experts",
    description: "Powered by Nebula Academy, leaders in modern workforce development."
  },
  {
    icon: TrendingUp,
    title: "Track Outcomes",
    description: "Built-in analytics to measure learner progress and organizational impact."
  }
];

export function FeaturesSection() {
  return (
    <section className="w-full bg-gradient-to-b from-[rgba(5,97,238,0.05)] to-[rgba(186,36,237,0.05)] px-4 sm:px-6 lg:px-[139px] py-20">
      <div className="container mx-auto flex flex-col items-center gap-10">
        {/* Section Header */}
        <div className="flex flex-col items-center gap-4 w-full max-w-[653px]">
          <h2 className="text-center text-2xl sm:text-3xl font-bold leading-normal text-black">
            Train the Way Today&apos;s Workforce Learns
          </h2>
          <p className="w-full max-w-[545px] text-center  font-normal leading-[140%] text-[#4A4A4A]">
            Our platform combines cutting-edge technology with proven learning science to deliver measurable results
          </p>
        </div>

        {/* Features Grid */}
        <div className="flex flex-col gap-5 w-full">
          {/* Top Row - 3 Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {features.slice(0, 3).map((feature, index) => (
              <Card key={index} className="p-6 border border-input bg-primary-foreground shadow-none">
                <CardContent className="flex flex-col items-start gap-5 p-0">
                  <div className="w-10 h-10 flex items-center justify-center">
                    <feature.icon className="w-8 h-8 text-indigo-500" strokeWidth={1.5}/>
                  </div>
                  <div className="flex flex-col items-start gap-3 w-full">
                    <h3 className="text-xl font-semibold text-foreground">
                      <span>{feature.title}</span>
                    </h3>
                    <p className="text-muted-foreground">
                      {feature.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Bottom Row - 2 Features */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mx-auto max-w-[1000px]">
            {features.slice(3, 5).map((feature, index) => (
              <Card key={index + 3} className="p-6 border border-input bg-primary-foreground shadow-none">
                <CardContent className="flex flex-col items-start gap-5 p-0">
                  <div className="w-10 h-10 flex items-center justify-center">
                    <feature.icon className="w-8 h-8 text-indigo-500" strokeWidth={1.5}/>
                  </div>
                  <div className="flex flex-col items-start gap-3 w-full">
                    <h3 className="text-xl font-semibold text-foreground">
                      <span>{feature.title}</span>
                    </h3>
                    <p className="text-muted-foreground w-full">
                      {feature.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
