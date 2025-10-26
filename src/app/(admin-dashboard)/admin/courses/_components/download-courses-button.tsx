import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface DownloadCoursesButtonProps {
  courses: any[]; // Or Course[]
}

export function DownloadCoursesButton({ courses }: DownloadCoursesButtonProps) {
  const handleDownload = () => {
    if (!courses || courses.length === 0) return;

    // Get all unique keys from all courses
    const allKeys = Array.from(
      new Set(courses.flatMap((course) => Object.keys(course)))
    );

    // For nested instructor, flatten to instructorFirstName, instructorLastName, etc.
    // Replace isInstructorLed with Type
    const headers = allKeys.flatMap((key) => {
      if (key === "instructor") {
        return [
          "instructorFirstName",
          "instructorLastName",
          "instructorUserId",
          "instructorEmail",
        ];
      }
      if (key === "isInstructorLed") {
        return ["type"];
      }
      return [key];
    });

    const csvRows = [
      headers.join(","),
      ...courses.map((course) =>
        headers
          .map((header) => {
            if (header.startsWith("instructor")) {
              if (!course.instructor) return "";
              if (header === "instructorFirstName")
                return JSON.stringify(course.instructor.firstName ?? "");
              if (header === "instructorLastName")
                return JSON.stringify(course.instructor.lastName ?? "");
              if (header === "instructorUserId")
                return JSON.stringify(course.instructor.userId ?? "");
              if (header === "instructorEmail")
                return JSON.stringify(course.instructor.email ?? "");
              return "";
            }
            if (header === "type") {
              return JSON.stringify(
                course.isInstructorLed ? "Instructor-led" : "Self-paced"
              );
            }
            return JSON.stringify(course[header] ?? "");
          })
          .join(",")
      ),
    ];

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "courses.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      className="h-8 w-8 p-0 text-[#666666] hover:bg-gray-100"
      onClick={handleDownload}
    >
      <Download className="h-4 w-4" />
    </Button>
  );
}
