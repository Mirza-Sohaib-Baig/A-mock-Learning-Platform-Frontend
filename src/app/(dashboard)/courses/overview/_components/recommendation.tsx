import { ChevronRight } from "lucide-react";
import Image from "next/image";

const recommendations = [
  {
    title: "Software engineering",
    description:
      "Learn how to build softwares with React, Next.js, and Tailwind CSS",
    image: "/images/banner.jpg",
  },
  {
    title: "Python for data science",
    description: "Learn data science with Python, Pandas, and NumPy",
    image: "/images/banner.jpg",
  },
  {
    title: "Data analysis with Python",
    description: "Learn data analysis with Python, Pandas, and NumPy",
    image: "/images/banner.jpg",
  },
];

export function Recommendation() {
  return (
    <div className="p-4">
      <h2 className="text-base font-medium mb-3">Recommendations for you</h2>
      <div className="space-y-4">
        {recommendations.map((recommendation, index) => (
          <div
            key={index}
            className="flex items-center gap-4 p-2 rounded-xl bg-primary/10"
          >
            <Image
              src={recommendation.image}
              alt="Recommendation"
              width={90}
              height={60}
              className="rounded-lg"
            />
            <div className="flex flex-col flex-1">
              <p className="text-sm font-medium">{recommendation.title}</p>
              <p className="text-xs text-gray-500">
                {recommendation.description}
              </p>
            </div>
            <div className="size-6">
              <ChevronRight className="w-6 h-6" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
