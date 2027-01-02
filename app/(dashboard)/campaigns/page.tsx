"use client";

import Link from "next/link";
import { ArrowLeft, Megaphone, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CampaignsPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-xl rounded-3xl border border-border bg-card p-8 sm:p-12 text-center shadow-sm">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-purple/15 via-indigo-500/15 to-brand-pink/15 border border-brand-purple/20">
          <Megaphone className="h-8 w-8 text-brand-purple" />
        </div>

        <div className="inline-flex items-center gap-1.5 rounded-full border border-brand-purple/25 bg-brand-purple/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-purple mb-4">
          <Sparkles className="h-3.5 w-3.5" />
          Coming Soon
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-foreground">
          Campaigns Coming Soon
        </h1>

        <p className="mt-3 text-sm sm:text-base text-muted-foreground max-w-md mx-auto leading-relaxed">
          We&apos;re building an upgraded AI campaign experience to help you plan, launch, and track your marketing campaigns effortlessly. Stay tuned!
        </p>

        <div className="mt-8 flex justify-center">
          <Button asChild className="rounded-xl gap-2">
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
