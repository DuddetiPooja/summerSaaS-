"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { refreshAllAI } from "@/actions/ai";
import { toast } from "sonner";

export function RefreshAIButton() {
  const [loading, setLoading] = useState(false);

  async function handleRefresh() {
    setLoading(true);
    const result = await refreshAllAI();
    setLoading(false);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success(`AI refreshed: ${result.insights ?? 0} insights generated`);
    }
  }

  return (
    <Button variant="gradient" onClick={handleRefresh} disabled={loading}>
      <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
      {loading ? "Refreshing..." : "Refresh AI Insights"}
    </Button>
  );
}
