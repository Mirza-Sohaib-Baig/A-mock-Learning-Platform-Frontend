import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioGroup } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { ChevronLeft, ChevronRight, Flag } from "lucide-react";
import { RadioOption } from "../_components/radio-option";

export default async function ExamPage({
  params,
}: {
  params: Promise<{ examId: string }>;
}) {
  const { examId } = await params;
  return (
    <div className="grid grid-cols-6 gap-4 my-5 items-start">
      <div className="border p-4 col-span-2 rounded-lg space-y-4">
        <p className="text-sm font-medium">Questions</p>
        <div className="flex gap-2 flex-wrap">
          {Array.from({ length: 10 }).map((_, index) => (
            <Button
              size="icon"
              variant={index === 0 ? "default" : "outline"}
              key={index}
              className="rounded-lg shadow-none"
            >
              {index + 1}
            </Button>
          ))}
        </div>
      </div>
      {/* <div className="border p-3 col-span-4 rounded-lg"></div> */}
      <Card className="col-span-4 shadow-none">
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <span className="text-xl font-semibold">Question 1</span>
            <Badge variant="outline" className="text-xs rounded-full">
              1 mark
            </Badge>
          </CardTitle>
          <Flag className="w-4 h-4" />
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="mb-4">
            What is the correct way to create a list in Python?
          </p>
          <RadioGroup>
            <RadioOption label="list = {1, 2, 3}" value="list = {1, 2, 3}" />
            <RadioOption label="list = [1, 2, 3]" value="list = [1, 2, 3]" />
            <RadioOption label="list = (1, 2, 3)" value="list = (1, 2, 3)" />
            <RadioOption
              label="list = &lt;1, 2, 3&gt;"
              value="list = &lt;1, 2, 3&gt;"
            />
          </RadioGroup>
          <Separator />
        </CardContent>
        <CardFooter className="justify-between">
          <Button variant="outline">
            <ChevronLeft />
            Previous
          </Button>
          <Button className="w-23">
            Next <ChevronRight />
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
