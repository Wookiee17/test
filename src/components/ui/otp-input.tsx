import { OTPInput as BaseOTPInput } from "input-otp";
import { cn } from "@/lib/utils";

interface OTPInputProps {
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  disabled?: boolean;
}

export function OTPInput({
  value,
  onChange,
  maxLength = 6,
  disabled = false,
}: OTPInputProps) {
  return (
    <div className="flex justify-center gap-2">
      <BaseOTPInput
        value={value}
        onChange={onChange}
        maxLength={maxLength}
        disabled={disabled}
        render={({ slots }) => (
          slots.map((slot, index) => (
            <input
              key={index}
              {...slot}
              className={cn(
                "h-12 w-12 text-lg text-center",
                "bg-background border border-input rounded-md",
                "focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background",
                "disabled:opacity-50 disabled:cursor-not-allowed"
              )}
            />
          ))
        )}
      />
    </div>
  );
}
