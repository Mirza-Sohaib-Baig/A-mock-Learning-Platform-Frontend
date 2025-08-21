import { AISparklIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { ChevronRight, Download, Share2 } from "lucide-react";
import Image from "next/image";

const careerPathItems = [
  { title: "Learn Linux", progress: 100 },
  { title: "Master Git & GitHub", progress: 70 },
  { title: "Understand Docker and Kubemetes", progress: 18 },
  { title: "Get AWS Certified", progress: 49 },
];

const certificates = [
  {
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/cfa60925661501827145cbe4113fc060c2870a24?width=269",
    title: "Completion - Software Engineering",
  },
  {
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/ea3dcb2573d09cf7b700b68bc48a616fe9894e91?width=260",
    title: "Completion - Software Engineering",
  },
];

export function ProfileSidebar() {
  return (
    <div className="p-4 sm:p-5 space-y-5">
      {/* Career Path Objective */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold">Career Path Objective</h3>

        <div className="border border-input rounded-lg bg-card p-2.5 relative">
          {/* Career Path Items */}
          <div className="space-y-8 pt-10">
            {careerPathItems.map((item, index) => (
              <div key={index} className="flex items-center gap-5">
                <div className="flex-1 space-y-2">
                  <h4 className="text-xs font-medium text-card-foreground leading-5">
                    {item.title}
                  </h4>
                </div>
                <div className="w-24">
                  <div className="relative w-full h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient rounded-full transition-all"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Career Path Timeline */}
          <div className="mt-8 px-2.5">
            <div className="relative">
              {/* Timeline Line */}
              <div className="h-px bg-black mb-2 mx-7"></div>

              {/* Timeline Points */}
              <div className="flex justify-between items-center px-7">
                <div className="flex flex-col items-center">
                  <div className="w-4 h-4 bg-[#0C5FED] rounded-full"></div>
                  <span className="text-xs text-[#666] mt-1">Learner</span>
                </div>

                <div className="flex flex-col items-center">
                  <div className="relative">
                    <div className="w-6 h-6 bg-[#F4F6F8] rounded-full border-2 border-black flex items-center justify-center">
                      <svg className="w-3 h-3" viewBox="0 0 22 22" fill="none">
                        <path
                          d="M15.315 7.08385L9.35301 13.0431L6.68551 10.3756C6.34176 10.0318 5.78076 10.0318 5.43701 10.3756C5.09326 10.7193 5.09326 11.2803 5.43701 11.6241L8.72876 14.9158C8.90201 15.0891 9.12751 15.1743 9.35301 15.1743C9.57851 15.1743 9.80401 15.0891 9.97726 14.9158L16.5635 8.33235C16.9073 7.9886 16.9073 7.4276 16.5635 7.08385C16.217 6.73735 15.6588 6.73735 15.315 7.08385Z"
                          fill="black"
                        />
                        <path
                          d="M11 0C4.9335 0 0 4.9335 0 11C0 17.0665 4.9335 22 11 22C17.0665 22 22 17.0665 22 11C22 4.9335 17.0665 0 11 0ZM11 20.2345C5.90975 20.2345 1.7655 16.093 1.7655 11C1.7655 5.907 5.90975 1.7655 11 1.7655C16.0903 1.7655 20.2345 5.907 20.2345 11C20.2345 16.093 16.0903 20.2345 11 20.2345Z"
                          fill="black"
                        />
                      </svg>
                    </div>
                  </div>
                  <span className="text-xs text-[#666] mt-1 text-center">
                    Interns
                  </span>
                </div>

                <div className="flex flex-col items-center">
                  <div className="w-4 h-4 bg-[#D9D9D9] rounded-full"></div>
                  <span className="text-xs text-[#666] mt-1 text-center">
                    Junior
                    <br />
                    Developer
                  </span>
                </div>

                <div className="flex flex-col items-center">
                  <div className="w-4 h-4 bg-[#D9D9D9] rounded-full"></div>
                  <span className="text-xs text-[#666] mt-1 text-center">
                    DevOps
                    <br />
                    Engineer
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Career Coaching Center */}
      <div className="bg-[#333] rounded-[10px] p-3 relative">
        <div className="flex gap-3">
          {/* AI Icon */}
          <div className="w-14 h-14 bg-linear-gradient rounded-[10px] flex items-center justify-center">
            <AISparklIcon className="w-8 h-8" />
          </div>

          {/* Content */}
          <div className="flex-1">
            <h4 className="text-sm font-semibold text-white mb-1">
              Career coaching center
            </h4>
            <p className="text-[11px] text-white leading-normal">
              Your AI-powered assistant for smarter career decisions.
            </p>
          </div>

          {/* Arrow Button */}
          <Button
            variant="outline"
            size="icon"
            className="w-8 h-8 border-[#E4E4E4] bg-white"
          >
            <ChevronRight className="size-3.5 text-[#989898]" />
          </Button>
        </div>
      </div>

      {/* Certificates */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-black dark:text-white">
          Certificate
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {certificates.map((cert, index) => (
            <div key={index} className="border rounded-lg bg-card p-3">
              <Image
                src={cert.image}
                alt={cert.title}
                width={134}
                height={136}
                className="w-full h-auto object-contain rounded mb-2"
              />
              <p className="text-xs text-card-foreground text-center">
                {cert.title}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Transcript */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-black dark:text-white">
          Transcript
        </h3>

        <div className="space-y-3">
          <p className="text-xs font-medium text-[#666] leading-[19px]">
            View and share your learning progress.
          </p>

          <div className="flex gap-2">
            <Button className="bg-[#4000FF] text-white h-[30px] px-4 text-xs gap-1">
              <Share2 className="w-3 h-3" />
              Share
            </Button>
            <Button variant="outline" className="h-[30px] px-4 text-xs gap-1">
              <Download className="w-3 h-3" />
              Download
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
