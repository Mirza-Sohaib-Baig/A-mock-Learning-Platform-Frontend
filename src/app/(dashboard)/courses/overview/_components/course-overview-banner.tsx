import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Eye, Heart, Share2, Star } from "lucide-react";
import Image from "next/image";

export function CourseOverviewBanner() {
  return (
    <div className="bg-linear-to-t from-indigo-600 to-blue-500 h-[430px] flex items-center justify-center px-6 py-10">
      <Card className="w-full h-full rounded-3xl">
        <CardContent className="grid grid-cols-5 h-full px-10 py-4">
          <div className="flex flex-col gap-2 justify-center h-full col-span-3">
            <p className="text-base font-medium text-muted-foreground">
              John Williams - Development
            </p>
            <h2 className="text-2xl font-semibold">Fundamentals of Python</h2>
            <div className="flex gap-2 text-base">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-500" fill="#ff6900" />
                <p className="text-foreground">4.9</p>
              </div>
              <p className="text-muted-foreground">
                720 Reviews 13 Lessons - 49 Hours
              </p>
            </div>
            {/* cta buttons */}
            <div className="flex gap-2 mt-4 items-center">
              <Button size="lg">Get Started</Button>
              <Button size="icon" variant="secondary" className="rounded-full">
                <Heart className="w-4 h-4" fill="white" stroke="white" />
              </Button>
              <Button variant="ghost" size="lg">
                <Share2 className="w-4 h-4" />
                <span>Share Course</span>
              </Button>
              <Button variant="ghost" size="lg">
                <Eye className="w-4 h-4" />
                <span>Preview Syllabus</span>
              </Button>
            </div>
          </div>
          <div className="relative h-full w-full col-span-2">
            <Image
              src="/images/banner.jpg"
              alt="Course Overview Banner"
              fill
              className="object-cover rounded-2xl"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
