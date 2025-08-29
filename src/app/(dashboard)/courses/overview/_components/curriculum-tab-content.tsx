import { Check } from "lucide-react";

interface CurriculumTabContentProps {
  course?: any;
}

export function CurriculumTabContent({ course }: CurriculumTabContentProps) {
  return (
    <div className="space-y-8 mt-3">
      {course?.manifest?.modules?.map((module: any, moduleIndex: number) => (
        <div key={moduleIndex} className="space-y-6">
          <h2 className="text-lg font-semibold">
            Module {module.order || moduleIndex + 1}: {module.title}
          </h2>
          {module.description && (
            <p className="text-muted-foreground">{module.description}</p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border px-4 py-6 rounded-lg">
            {module.lessons?.map((lesson: any, lessonIndex: number) => (
              <div key={lessonIndex} className="space-y-3">
                <h3 className="font-medium text-base">
                  Lesson {lesson.order || lessonIndex + 1}: {lesson.title}
                </h3>
                {lesson.description && (
                  <p className="text-sm text-muted-foreground mb-2">
                    {lesson.description}
                  </p>
                )}
                <ul className="space-y-2">
                  {lesson.files?.map((file: any, fileIndex: number) => (
                    <li key={fileIndex} className="flex items-start gap-3">
                      <div className="size-5">
                        <Check className="size-5 text-primary" />
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {file.title} ({file.type})
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      ))}
      {(!course?.manifest?.modules || course.manifest.modules.length === 0) && (
        <div className="text-center py-8">
          <p className="text-muted-foreground">No curriculum available for this course yet.</p>
        </div>
      )}
    </div>
  );
}
