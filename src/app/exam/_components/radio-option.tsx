import { Label } from "@/components/ui/label";
import { RadioGroupItem } from "@/components/ui/radio-group";

export function RadioOption({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center space-x-2">
      <RadioGroupItem value={value} id={value} />
      <Label className="font-mono" htmlFor={value}>
        {label}
      </Label>
    </div>
  );
}
