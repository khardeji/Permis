import { useNavigate, useRouter } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function BackButton({
  fallbackTo = "/",
  label = "Retour",
  iconOnly = false,
  className,
}: {
  fallbackTo?: string;
  label?: string;
  iconOnly?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const navigate = useNavigate();

  function handleBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.history.back();
    } else {
      navigate({ to: fallbackTo as "/" });
    }
  }

  if (iconOnly) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={handleBack}
        aria-label={label}
        title={label}
        className={cn("shrink-0", className)}
      >
        <ArrowLeft className="size-5" />
      </Button>
    );
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={handleBack}
      className={cn("-ml-2 w-fit gap-1.5 text-muted-foreground hover:text-primary", className)}
    >
      <ArrowLeft className="size-4" /> {label}
    </Button>
  );
}
