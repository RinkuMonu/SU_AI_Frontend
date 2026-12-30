"use client";
import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Settings, Bell, HelpCircle, Save, CheckCircle2, ArrowRight, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import influencerService from '@/services/influencer.service';

export default function InfluencerSettingsPage() {
  const [prefs, setPrefs] = useState({
    email_hiring_alerts: true,
    escrow_payment_alerts: true,
    revision_alerts: true,
  });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    influencerService.getMyProfile().then((res) => {
      const savedPrefs = (res?.data as any)?.notification_preferences;
      if (savedPrefs && typeof savedPrefs === 'object') {
        setPrefs((prev) => ({ ...prev, ...savedPrefs }));
      }
    }).catch(() => {});
  }, []);

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await influencerService.updateMyProfile({ notification_preferences: prefs } as any);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch {
      // Non-fatal fallback
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="pb-4 border-b border-white/10">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Settings className="w-6 h-6 text-[#be32ff]" /> Creator Settings &amp; Support
        </h1>
        <p className="text-xs text-neutral-400 mt-1">
          Manage your notification preferences and access dedicated Creator Support.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-[#0e0f17] border-white/10 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Bell className="w-4 h-4 text-purple-400" /> Notification Preferences
          </h3>
          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5 cursor-pointer">
              <span className="text-neutral-300">Email alerts for new Brand Hiring Requests</span>
              <input
                type="checkbox"
                checked={prefs.email_hiring_alerts}
                onChange={(e) => setPrefs((p) => ({ ...p, email_hiring_alerts: e.target.checked }))}
                className="rounded accent-[#be32ff]"
              />
            </label>
            <label className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5 cursor-pointer">
              <span className="text-neutral-300">Escrow payment deposit notifications</span>
              <input
                type="checkbox"
                checked={prefs.escrow_payment_alerts}
                onChange={(e) => setPrefs((p) => ({ ...p, escrow_payment_alerts: e.target.checked }))}
                className="rounded accent-[#be32ff]"
              />
            </label>
            <label className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5 cursor-pointer">
              <span className="text-neutral-300">Revision request alerts</span>
              <input
                type="checkbox"
                checked={prefs.revision_alerts}
                onChange={(e) => setPrefs((p) => ({ ...p, revision_alerts: e.target.checked }))}
                className="rounded accent-[#be32ff]"
              />
            </label>
          </div>
          <Button
            size="sm"
            disabled={saving}
            onClick={() => void handleSave()}
            className="bg-gradient-to-r from-[#fc9a5d] to-[#be32ff] text-white text-xs font-semibold cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
            ) : saved ? (
              <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
            ) : (
              <Save className="w-3.5 h-3.5 mr-1" />
            )}
            {saved ? 'Preferences Saved' : 'Save Preferences'}
          </Button>
        </Card>

        <Card className="bg-[#0e0f17] border-white/10 rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-emerald-400" /> Dedicated Creator Support
          </h3>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Need assistance with a collaboration agreement, payment payout, or deliverable verification? Submit a ticket directly in Support Center.
          </p>
          <Link
            href="/influencer/support"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-xs font-semibold text-emerald-300 transition-colors"
          >
            <span>Open Creator Support Center</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </Card>
      </div>
    </div>
  );
}
