import { cn } from "@/lib/utils";
import viviLogo from "@/assets/vivi-logo.png";

interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <div className={cn("flex items-center space-x-2", className)}>
      <img src={viviLogo} alt="Vivi" className="w-10 h-10 object-contain" />
      <span className="font-semibold text-xl">Saleslife</span>
    </div>
  );
}
