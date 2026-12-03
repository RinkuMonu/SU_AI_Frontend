"use client";

import React, { useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/auth/AuthProvider";
import { businessService } from "@/services/business.service";
import { socialService } from "@/services/social.service";
import { normalizeRole } from "@/lib/role-routing";
import { evaluatePlatformConnections, shouldDisplaySocialModal } from "@/lib/social-connectivity";
import {
  recordSocialModalDismissal,
  resetPlanModalCooldown,
  setActiveModal,
  getActiveModal,
  isSocialPopupEligible,
  setSocialEvaluating,
  notifySocialResolved,
} from "@/lib/popup-coordinator";
import { SocialConnectivityModal } from "./SocialConnectivityModal";

export function AutomaticSocialConnectivityModal() {
  const { user, isLoading } = useAuth();
  const pathname = usePathname();

  const [isOpen, setIsOpen] = useState(false);
  const [sessionDismissed, setSessionDismissed] = useState(false);

  /**
   * Evaluates onboarding prerequisites and queries backend for authoritative status.
   */
  const evaluateOnboardingState = useCallback(async () => {
    // 1. Wait until authentication state is ready
    if (isLoading || !user) return;

    // 2. Strict Role Check: Businessman only
    const role = normalizeRole(user.role);
    if (role !== "businessman") {
      setIsOpen(false);
      notifySocialResolved("skipped");
      return;
    }

    // 3. If dismissed in this mounted session, preserve dismissal
    if (sessionDismissed) {
      setIsOpen(false);
      notifySocialResolved("skipped");
      return;
    }

    setSocialEvaluating(true);
    try {
      // 4. Query authoritative backend sources concurrently (includes business services & onboarding state)
      const [bizRes, socialRes] = await Promise.allSettled([
        businessService.getMyBusiness(),
        socialService.getOnboardingStatus(),
      ]);

      const biz = bizRes.status === "fulfilled" ? bizRes.value : null;
      const socialStatus = socialRes.status === "fulfilled" ? socialRes.value : null;

      // 5. Check platform connections
      const connectionState = evaluatePlatformConnections(biz, socialStatus);

      // 6. If at least 1 account is connected, skip social popup and let Plans evaluate
      if (connectionState.hasAtLeastOne) {
        setIsOpen(false);
        notifySocialResolved("skipped");
        return;
      }

      // 7. Evaluate whether to display modal (passing full user & business objects)
      const shouldOpen = shouldDisplaySocialModal({
        user,
        userRole: user.role,
        business: biz,
        connectionState,
        sessionDismissed,
        pathname,
      });

      if (shouldOpen) {
        setSocialEvaluating(false);
        setActiveModal("social");
        setIsOpen(true);
      } else {
        setIsOpen(false);
        notifySocialResolved("skipped");
      }
    } catch (err) {
      console.warn("Unable to evaluate social connectivity onboarding state", err);
      notifySocialResolved("skipped");
    }
  }, [user, isLoading, pathname, sessionDismissed]);

  // Run evaluation on mount and route changes
  useEffect(() => {
    evaluateOnboardingState();
  }, [evaluateOnboardingState]);

  // Listen for popup active changes from coordinator or checkpoints
  useEffect(() => {
    const handleActiveChanged = () => {
      const active = getActiveModal();
      if (active !== null && active !== "social") {
        setIsOpen(false);
      }
    };

    if (typeof window !== "undefined") {
      window.addEventListener("popup:active_changed", handleActiveChanged);
      return () => {
        window.removeEventListener("popup:active_changed", handleActiveChanged);
      };
    }
  }, []);

  /**
   * Handles user decline or close action.
   * Closes Social popup and triggers Plans popup next in sequence.
   */
  const handleDecline = () => {
    recordSocialModalDismissal();
    setActiveModal(null);
    setIsOpen(false);
    setSessionDismissed(true);
    resetPlanModalCooldown();
    notifySocialResolved("dismissed");
  };

  /**
   * Handles successful continuation after >=1 account is connected.
   */
  const handleContinueSuccess = () => {
    recordSocialModalDismissal();
    setActiveModal(null);
    setIsOpen(false);
    setSessionDismissed(true);
    resetPlanModalCooldown();
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("social:completed"));
    }
    notifySocialResolved("completed");
  };

  if (!isOpen) return null;

  return (
    <SocialConnectivityModal
      isOpen={isOpen}
      onClose={handleDecline}
      onContinueSuccess={handleContinueSuccess}
      isModal={true}
    />
  );
}

