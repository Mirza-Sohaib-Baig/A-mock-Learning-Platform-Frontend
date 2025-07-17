import Image from "next/image";
import { StarIcon } from "@/components/icons";

interface Course {
  id: number;
  title: string;
  users: string;
  rating: number;
  image: string;
}

const courses: Course[] = [
  {
    id: 1,
    title: "Test Curriculum",
    users: "1230 Users",
    rating: 4.5,
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/f52939a82cb0483d8700cb66a1ee3ff12ddc4676?width=240",
  },
  {
    id: 2,
    title: "Software Engineering",
    users: "1230 Users",
    rating: 4.3,
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/3f50c68ab8acbe4f87ae0426e04304aff27f466b?width=219",
  },
  {
    id: 3,
    title: "Python Data Analysis",
    users: "1230 Users",
    rating: 4.2,
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/0ec5711301e51b1f0d7346826aeaf2f9b317e5c8?width=213",
  },
  {
    id: 4,
    title: "Test Curriculum",
    users: "1230 Users",
    rating: 4.2,
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/f52939a82cb0483d8700cb66a1ee3ff12ddc4676?width=240",
  },
  {
    id: 5,
    title: "Test Curriculum",
    users: "1230 Users",
    rating: 4.1,
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/f52939a82cb0483d8700cb66a1ee3ff12ddc4676?width=240",
  },
  {
    id: 6,
    title: "Test Curriculum",
    users: "1230 Users",
    rating: 4.0,
    image:
      "https://api.builder.io/api/v1/image/assets/TEMP/3f50c68ab8acbe4f87ae0426e04304aff27f466b?width=219",
  },
];

function CourseCard({ course }: { course: Course }) {
  return (
    <div className="w-full p-3 rounded-lg border border-gray-200 bg-white/50 backdrop-blur-sm hover:bg-white/80 transition-colors">
      <div className="flex gap-3">
        <div className="w-16 h-12 rounded bg-gray-200 overflow-hidden flex-shrink-0">
          <Image
            className="w-full h-full object-cover"
            src={course.image}
            alt={course.title}
            width={64}
            height={48}
          />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-xs text-black truncate mb-1">
            {course.title}
          </h3>
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-600">{course.users}</p>
            <div className="flex items-center gap-1">
              <StarIcon size={10} />
              <span className="text-xs text-gray-700 font-medium">
                {course.rating}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PopularCourses() {
  return (
    <div className="w-full h-full flex flex-col">
      <h2 className="text-black font-semibold text-sm mb-4">Popular Courses</h2>

      <div className="space-y-3 flex-1 overflow-y-auto">
        {courses.map((course) => (
          <CourseCard key={course.id} course={course} />
        ))}
      </div>
    </div>
  );
}
