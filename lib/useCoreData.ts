"use client";

import { useCallback, useEffect, useState } from "react";
import { useCurrentUser } from "@/components/AuthGate";
import { supabase } from "@/lib/supabase";
import type { Core, Session } from "@/lib/types";

export function useCoreData() {
  const { user, loading: userLoading } = useCurrentUser();
  const [cores, setCores] = useState<Core[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError("");
    const [coresResult, sessionsResult] = await Promise.all([
      supabase
        .from("cores")
        .select("*")
        .eq("user_id", user.id)
        .order("period_end", { ascending: true }),
      supabase
        .from("sessions")
        .select("*")
        .eq("user_id", user.id)
        .order("recorded_at", { ascending: false })
    ]);

    if (coresResult.error || sessionsResult.error) {
      setError(coresResult.error?.message ?? sessionsResult.error?.message ?? "");
    } else {
      setCores((coresResult.data ?? []) as Core[]);
      setSessions((sessionsResult.data ?? []) as Session[]);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (userLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }
    refresh();
  }, [refresh, user, userLoading]);

  return { user, cores, sessions, loading, error, refresh };
}
