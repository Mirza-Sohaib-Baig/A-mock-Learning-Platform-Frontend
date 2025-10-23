import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Star } from "lucide-react";

export function InstructorRating() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-foreground">
          Instructor Rating
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-12 h-12 bg-orange-100 dark:bg-orange-900 rounded-lg">
            <Star className="w-8 h-8 text-orange-500 fill-current" />
          </div>
          <div>
            <div className="text-2xl font-bold text-foreground">4.5</div>
            <div className="text-sm text-muted-foreground">
              Based on 326 student reviews
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
