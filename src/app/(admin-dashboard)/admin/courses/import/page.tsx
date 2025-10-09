"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSidebar } from "@/hooks/use-sidebar";
import { ChevronDown, Share2, Upload } from "lucide-react";
import { useEffect, useState } from "react";

export default function ImportCoursePage() {
  const { setImportMode } = useSidebar();
  const [selectedAlignment, setSelectedAlignment] = useState("Self-paced");

  // Activate import mode when component mounts
  useEffect(() => {
    setImportMode(true);
    
    // Cleanup: deactivate import mode when component unmounts
    return () => {
      setImportMode(false);
    };
  }, [setImportMode]);

  const recentCourses = [
    {
      title: "Web Development with Django",
      description: "Build modern, scalable web apps using Django.",
      points: ["MVC framework basics", "Create dynamic websites", "Work with databases"]
    },
    {
      title: "Data Science Essentials",
      description: "Get started with ML algorithms and concepts",
      points: ["Pandas & NumPy basics", "Data visualization", "Real-world datasets"]
    },
    {
      title: "Machine Learning Fundamentals",
      description: "Get started with ML algorithms and concepts",
      points: ["Supervised vs unsupervised learning", "Train simple models", "Evaluate performance"]
    },
    {
      title: "API Integration with Python",
      description: "Build modern, scalable web apps using Django.",
      points: ["MVC framework basics", "Create dynamic websites", "Work with databases"]
    },
    {
      title: "Data Science Essentials",
      description: "Get started with ML algorithms and concepts",
      points: ["Pandas & NumPy basics", "Data visualization", "Real-world datasets"]
    },
    {
      title: "Python for Beginners",
      description: "Get started with ML algorithms and concepts",
      points: ["Supervised vs unsupervised learning", "Train simple models", "Evaluate performance"]
    }
  ];

  return (
    <>
      <Header>
        <HeaderTitle>Import Course</HeaderTitle>
      </Header>

      <div className="p-6">
        {/* Main Content */}
        <div className="max-w-6xl mx-auto">
          {/* Action Buttons */}
          <div className="flex justify-end gap-4 mb-6">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="outline" 
                  className="px-4 py-2 border border-gray-300 rounded-md bg-white text-sm text-gray-900 hover:bg-gray-50 justify-between min-w-[120px]"
                >
                  {selectedAlignment}
                  <ChevronDown className="h-4 w-4 text-gray-500" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-[120px]">
                <DropdownMenuItem 
                  onClick={() => setSelectedAlignment("Self-paced")}
                  className="cursor-pointer"
                >
                  Self-paced
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => setSelectedAlignment("Instructor-led")}
                  className="cursor-pointer"
                >
                  Instructor-led
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="outline" className="text-gray-600">
              Save Draft
            </Button>
            <Button className="bg-black text-white hover:bg-gray-800">
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
          </div>

          {/* Upload File Section */}
          <Card className="mb-8">
            <CardContent className="p-8">
              <h2 className="text-xl font-semibold mb-6">Upload File</h2>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-gray-400 transition-colors cursor-pointer">
                <Upload className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">Max 120 MB, PNG, PDF, JPEG</p>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  Browse files
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Recent Course Section */}
          <div>
            <h2 className="text-xl font-semibold mb-6">Recent Course</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentCourses.map((course, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-6">
                    <h3 className="font-semibold text-lg mb-2">{course.title}</h3>
                    <p className="text-gray-600 mb-4">{course.description}</p>
                    <ul className="space-y-1">
                      {course.points.map((point, pointIndex) => (
                        <li key={pointIndex} className="text-sm text-gray-500 flex items-start">
                          <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                          {point}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
