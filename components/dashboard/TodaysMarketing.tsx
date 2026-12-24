"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { analyticsService } from "@/services/analytics.service";
import { supportService } from "@/services/support.service";
import { campaignService } from "@/services/campaign.service";

interface MarketingData {
  postsReels: number;
  enquiries: number;
  campaigns: number;
  loading: boolean;
}

export function TodaysMarketing() {
  const [data, setData] = useState<MarketingData>({
    postsReels: 0,
    enquiries: 0,
    campaigns: 0,
    loading: true,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [analyticsRes, supportRes, campaignsRes] = await Promise.all([
          analyticsService.getAnalyticsOverview(7).catch(() => null),
          supportService.listConversations().catch(() => ({ items: [], total: 0, unread_total: 0 })),
          campaignService.getCampaigns().catch(() => ({ data: [] })),
        ]);

        let postsReels = 0;
        if (analyticsRes) {
          postsReels = (analyticsRes.content.posts || 0) + (analyticsRes.content.reels || 0);
        }

        const enquiries = supportRes?.items
          ? supportRes.items.filter((c) => !["resolved", "closed"].includes((c.status || "").toLowerCase())).length
          : 0;
        const campaigns = campaignsRes?.data ? campaignsRes.data.length : 0;

        setData({
          postsReels: postsReels,
          enquiries: enquiries,
          campaigns,
          loading: false,
        });
      } catch (error) {
        console.error("Failed to load today's marketing data", error);
        setData((prev) => ({ ...prev, loading: false }));
      }
    };

    fetchData();
  }, []);

  return (
    <div className="space-y-3.5">
      <div>
        <h2 className="text-2xl sm:text-3xl font-normal tracking-tight text-white">
          Today&apos;s Marketing
        </h2>
        <p className="text-sm sm:text-base text-slate-300 mt-1">
          Track today&apos;s posts, customer enquiries, and active campaigns at a glance.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Card 1: Today's Post & Reel */}
        <Link href="/content?type=post" className="block group">
          <div
            className="relative rounded-2xl overflow-hidden border border-emerald-400/40 aspect-[16/9] sm:aspect-auto sm:h-44 shadow-[0_10px_30px_rgba(16,185,129,0.2)] hover:border-emerald-300/80 hover:shadow-[0_18px_45px_rgba(16,185,129,0.4)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:scale-[1.02] active:scale-[0.99] bg-no-repeat"
            style={{
              backgroundImage: "url('/images/dashboard/marketing-post-reel-v3.webp')",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-3.5 pt-8">
              <h3 className="text-sm sm:text-base font-semibold text-white !text-white leading-tight">Today&apos;s Post &amp; Reel</h3>
              <p className="text-[11px] sm:text-xs text-slate-200 !text-slate-200 mt-0.5 line-clamp-1">Festive &amp; product creatives in 1 click</p>
            </div>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent"
            />
          </div>
        </Link>

        {/* Card 2: Customer Enquiries */}
        <Link href="/support" className="block group">
          <div
            className="relative rounded-2xl overflow-hidden border border-amber-400/40 aspect-[16/9] sm:aspect-auto sm:h-44 shadow-[0_10px_30px_rgba(245,158,11,0.2)] hover:border-amber-300/80 hover:shadow-[0_18px_45px_rgba(245,158,11,0.4)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:scale-[1.02] active:scale-[0.99] bg-no-repeat"
            style={{
              backgroundImage: "url('/images/dashboard/marketing-enquiries-v3.webp')",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-3.5 pt-8">
              <h3 className="text-sm sm:text-base font-semibold text-white !text-white leading-tight">Customer Enquiries</h3>
              <p className="text-[11px] sm:text-xs text-slate-200 !text-slate-200 mt-0.5 line-clamp-1">
                {data.enquiries > 0
                  ? `${data.enquiries} ${data.enquiries === 1 ? "Enquiry needs" : "Enquiries need"} attention`
                  : "No enquiries need attention"}
              </p>
            </div>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent"
            />
          </div>
        </Link>

        {/* Card 3: Campaign Running */}
        <Link href="/campaigns" className="block group">
          <div
            className="relative rounded-2xl overflow-hidden border border-indigo-400/40 aspect-[16/9] sm:aspect-auto sm:h-44 shadow-[0_10px_30px_rgba(59,130,246,0.2)] hover:border-indigo-300/80 hover:shadow-[0_18px_45px_rgba(59,130,246,0.4)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-2 hover:scale-[1.02] active:scale-[0.99] bg-no-repeat"
            style={{
              backgroundImage: "url('/images/dashboard/marketing-campaign-v3.webp')",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-3.5 pt-8">
              <h3 className="text-sm sm:text-base font-semibold text-white !text-white leading-tight">Campaign Running</h3>
              <p className="text-[11px] sm:text-xs text-slate-200 !text-slate-200 mt-0.5 line-clamp-1">
                {data.campaigns > 0 ? `${data.campaigns} Active Campaigns Running` : "No active campaigns"}
              </p>
            </div>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent"
            />
          </div>
        </Link>
      </div>
    </div>
  );
}
