"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { getSupabaseBrowserClient } from "../../../lib/supabase-browser";

export default function AuthCallbackPage() {
  const router = useRouter();
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);

  useEffect(() => {
    const processCallback = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error("Auth callback session error", error);
      }

      // Give the auth listener in HeroSection a moment to fire, then return home
      setTimeout(() => {
        router.replace("/");
      }, 1200);
    };

    void processCallback();
  }, [router, supabase]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-blue-50 via-white to-fuchsia-50 text-center">
      <div className="rounded-3xl border border-slate-200 bg-white px-10 py-12 shadow-lg shadow-blue-100/50">
        <Loader2 className="mx-auto size-10 animate-spin text-blue-500" />
        <p className="mt-5 text-lg font-medium text-slate-800">
          Linking your Google account…
        </p>
        <p className="mt-2 text-sm text-slate-500">
          We&apos;re provisioning your dedicated Hirebuddy mailbox. You&apos;ll be redirected in a moment.
        </p>
      </div>
    </div>
  );
}
