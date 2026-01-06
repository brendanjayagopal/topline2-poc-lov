import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface RegenerationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRegenerate: () => void;
  onLoadExisting: () => void;
}

export function RegenerationDialog({
  open,
  onOpenChange,
  onRegenerate,
  onLoadExisting,
}: RegenerationDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Saved Email Found</AlertDialogTitle>
          <AlertDialogDescription>
            You have a saved email for this stage. Would you like to regenerate a new email or load the existing one?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              onLoadExisting();
              onOpenChange(false);
            }}
            className="bg-secondary text-secondary-foreground hover:bg-secondary/80"
          >
            No (Load Existing)
          </AlertDialogAction>
          <AlertDialogAction
            onClick={(e) => {
              e.preventDefault();
              onRegenerate();
              onOpenChange(false);
            }}
          >
            Yes (Regenerate)
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
