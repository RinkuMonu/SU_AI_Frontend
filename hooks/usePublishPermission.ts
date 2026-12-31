"use client";

import { useEffect, useState } from "react";
import teamService from "@/services/team.service";

export function usePublishPermission() {
  const [canPublish, setCanPublish] = useState(true);
  const [isTeamMember, setIsTeamMember] = useState(false);

  useEffect(() => {
    let active = true;
    teamService
      .getWorkspace()
      .then((ws) => {
        if (!active) return;
        setIsTeamMember(Boolean(ws?.is_team_member));
        setCanPublish(ws?.is_team_member ? Boolean(ws?.can_publish) : true);
      })
      .catch(() => {
        // Default permissive in UI; backend enforces 403 if restricted.
      });
    return () => {
      active = false;
    };
  }, []);

  return { canPublish, isTeamMember };
}
