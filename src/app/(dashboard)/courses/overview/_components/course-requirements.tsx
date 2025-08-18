import {
  Book,
  Clock,
  Computer,
  Download,
  FileText,
  Languages,
  Settings,
} from "lucide-react";

export function CourseRequirements() {
  return (
    <div className="p-4">
      <h2 className="text-base font-medium mb-3">Course requirements</h2>
      <div className="border p-4 rounded-lg space-y-3">
        <div className="flex items-center gap-2">
          <Settings size={14} />
          <p>Basic computer skills</p>
        </div>
        <div className="flex items-center gap-2">
          <Computer size={14} />
          <p>A personal computer</p>
        </div>
        <div className="flex items-center gap-2">
          <Book size={14} />
          <p>Desire to learn</p>
        </div>
        <div className="flex items-center gap-2">
          <Languages size={14} />
          <p>English conversational</p>
        </div>
        <div className="flex items-center gap-2">
          <Clock size={14} />
          <p>49h 25min</p>
        </div>
        <div className="flex items-center gap-2">
          <FileText size={14} />
          <p>8 Practice tests</p>
        </div>
        <div className="flex items-center gap-2">
          <Download size={14} />
          <p>20 downloadable files</p>
        </div>
      </div>
    </div>
  );
}
