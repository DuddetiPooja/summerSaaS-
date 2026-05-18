"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { useSession } from "next-auth/react";
import { clientSignOut } from "@/lib/client-sign-out";
import { Bell, Moon, Sun, Search, Bot, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUIStore } from "@/store/ui-store";
import { AIAssistant } from "@/components/ai/ai-assistant";
import Link from "next/link";

export function TopNav() {
  const { theme, setTheme } = useTheme();
  const { data: session } = useSession();
  const { toggleAssistant } = useUIStore();
  const [alertCount, setAlertCount] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetch("/api/alerts")
      .then((r) => r.json())
      .then((d) => setAlertCount(d.unread ?? 0))
      .catch(() => {});
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b border-card-border bg-background/80 px-6 backdrop-blur-xl">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input placeholder="Search sales, customers..." className="pl-10" />
        </div>

        <Button variant="ghost" size="icon" onClick={toggleAssistant} title="AI Assistant">
          <Bot className="h-5 w-5" />
        </Button>

        <Link href="/dashboard/alerts">
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            {alertCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
                {alertCount}
              </span>
            )}
          </Button>
        </Link>

        {mounted && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        )}

        <div className="flex items-center gap-2 rounded-xl border border-card-border px-3 py-1.5">
          <User className="h-4 w-4 text-primary" />
          <div className="hidden sm:block text-sm">
            <p className="font-medium">{session?.user?.name}</p>
            <p className="text-xs text-muted">{session?.user?.role}</p>
          </div>
          <Button variant="ghost" size="icon" onClick={() => void clientSignOut()}>
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>
      <AIAssistant />
    </>
  );
}
