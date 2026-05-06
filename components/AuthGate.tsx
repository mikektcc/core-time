"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { hasSupabaseEnv, supabase } from "@/lib/supabase";

export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    supabase.auth.getUser().then(({ data }) => {
      if (!alive) return;
      setUser(data.user);
      setLoading(false);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, []);

  return { user, loading };
}

export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading } = useCurrentUser();

  useEffect(() => {
    if (!loading && !user && pathname !== "/login") {
      router.replace("/login");
    }
    if (!loading && user && pathname === "/login") {
      router.replace("/");
    }
  }, [loading, pathname, router, user]);

  if (!hasSupabaseEnv && pathname !== "/login") {
    return (
      <main className="mx-auto flex min-h-screen max-w-md items-center px-5">
        <div className="rounded-lg border border-gold/30 bg-paper p-5 shadow-soft">
          <p className="text-sm font-semibold text-moss">Supabase設定が必要です</p>
          <p className="mt-2 text-sm leading-6 text-soil">
            `.env.local` に `NEXT_PUBLIC_SUPABASE_URL` と
            `NEXT_PUBLIC_SUPABASE_ANON_KEY` を設定してください。
          </p>
        </div>
      </main>
    );
  }

  if (loading || (!user && pathname !== "/login")) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md items-center justify-center px-5 text-sm text-soil">
        Core Timeを読み込んでいます
      </main>
    );
  }

  return children;
}
