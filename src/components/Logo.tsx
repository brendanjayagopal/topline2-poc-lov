import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import toplineLogo from "@/assets/topline-logo.png";

const logoVariants = cva(
  "mix-blend-multiply dark:mix-blend-screen dark:[filter:invert(1)_hue-rotate(180deg)]",
  {
    variants: {
      size: {
        sm: "h-6",
        md: "h-8",
        lg: "h-10",
        xl: "h-12",
        compact: "h-8 w-8 object-cover object-left",
      },
      variant: {
        default: "",
        monochrome: "grayscale opacity-60",
      },
    },
    defaultVariants: {
      size: "lg",
      variant: "default",
    },
  }
);

export interface LogoProps
  extends React.ImgHTMLAttributes<HTMLImageElement>,
    VariantProps<typeof logoVariants> {}

export function Logo({ size, variant, className, ...props }: LogoProps) {
  return (
    <img
      src={toplineLogo}
      alt="TopLine"
      className={cn(logoVariants({ size, variant }), className)}
      {...props}
    />
  );
}
