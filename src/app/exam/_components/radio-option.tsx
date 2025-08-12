import { Label } from "@/components/ui/label";
import { RadioGroupItem } from "@/components/ui/radio-group";
import { memo } from "react";

interface RadioOptionProps {
  label: string;
  value: string;
}

export const RadioOption = memo<RadioOptionProps>(({ label, value }) => {
  return (
    <div className="flex items-center space-x-2">
      <RadioGroupItem value={value} id={value} />
      <Label className="font-mono" htmlFor={value}>
        {label}
      </Label>
    </div>
  );
});

RadioOption.displayName = "RadioOption";
