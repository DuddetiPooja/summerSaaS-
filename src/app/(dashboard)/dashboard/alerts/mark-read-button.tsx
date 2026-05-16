"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { markAlertRead } from "@/actions/alerts";
import { toast } from "sonner";

export function MarkReadButton({ alertId }: { alertId: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await markAlertRead(alertId);
          if (result.error) toast.error(result.error);
          else toast.success("Marked as read");
        })
      }
    >
      {pending ? "..." : "Mark read"}
    </Button>
  );
}
