"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
  Menu,
  SendHorizontal,
  Sparkles,
  X,
} from "lucide-react";

import { Button } from "./ui/button";
import { cn } from "../lib/utils";
import { getSupabaseBrowserClient } from "../lib/supabase-browser";

type FlowStatus = "idle" | "authenticating" | "mailbox" | "success" | "error";

type MailboxSummary = {
  id: string;
  email_address: string;
  status: string;
  created_at: string;
};

type MailboxRecord = {
  id: string;
  email_address: string;
  local_part: string;
  encrypted_password: string;
  status: string;
  created_at: string;
};

const menuItems = [
  { name: "Why Hirebuddy", href: "#promise" },
  { name: "Playbook", href: "#journey" },
  { name: "Outcomes", href: "#impact" },
  { name: "Contact", href: "#contact" },
];

export function HeroSection() {
  const [menuState, setMenuState] = useState(false);
  const [status, setStatus] = useState<FlowStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mailbox, setMailbox] = useState<MailboxSummary | null>(null);
  const [mailboxRecord, setMailboxRecord] = useState<MailboxRecord | null>(null);
  const [displayName, setDisplayName] = useState<string>("");

  const supabase = useMemo(() => getSupabaseBrowserClient(), []);
  const processedUserRef = useRef<string | null>(null);

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_OUT") {
        processedUserRef.current = null;
        setStatus("idle");
        setMailbox(null);
        setMailboxRecord(null);
        setDisplayName("");
        return;
      }

      if (event === "SIGNED_IN" && session?.user) {
        const user = session.user;

        if (processedUserRef.current === user.id) {
          return;
        }
        processedUserRef.current = user.id;

        setStatus("mailbox");
        setErrorMessage(null);
        setDisplayName((user.user_metadata?.full_name as string | undefined) ?? "");

        try {
          const response = await fetch("/api/create-mailbox", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.access_token}`,
            },
            body: JSON.stringify({ userName: user.user_metadata?.full_name }),
          });

          const payload = await response
            .json()
            .catch(() => ({ success: false, error: "Unexpected response" }));

          if (!response.ok || payload?.success === false) {
            setErrorMessage(payload?.error ?? "Failed to create mailbox");
            setStatus("error");
            return;
          }

          setMailbox(payload.mailbox as MailboxSummary);
          setStatus("success");

          const { data: mailboxRow, error: mailboxError } = await supabase
            .from("user_mailboxes")
            .select("id,email_address,local_part,encrypted_password,status,created_at")
            .eq("user_id", user.id)
            .maybeSingle();

          if (mailboxError) {
            console.error("Failed to load mailbox record", mailboxError);
            return;
          }

          setMailboxRecord(mailboxRow as MailboxRecord | null);
        } catch (error) {
          console.error("Mailbox provisioning failed", error);
          setErrorMessage("Unexpected error while creating the mailbox");
          setStatus("error");
        }
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  const handleGoogleSignup = async () => {
    setStatus("authenticating");
    setErrorMessage(null);

    const redirectTo =
      process.env.NEXT_PUBLIC_SUPABASE_REDIRECT_URL ||
      `${window.location.origin}/auth/callback`;

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
      },
    });

    if (error) {
      setErrorMessage(error.message);
      setStatus("error");
    }
  };

  const isBusy = status === "authenticating";

  const currentEmail = mailboxRecord?.email_address ?? mailbox?.email_address ?? "candidate@joinhirebox.com";
  const createdAt = mailboxRecord?.created_at ?? mailbox?.created_at ?? "";

  return (
    <>
      <header>
        <nav
          data-state={menuState && "active"}
          className="group fixed z-30 w-full border-b border-hb-border bg-[color:var(--hb-background)]/90 backdrop-blur-lg transition"
        >
          <div className="m-auto max-w-6xl px-6">
            <div className="flex flex-wrap items-center justify-between gap-6 py-4 lg:gap-0">
              <div className="flex w-full justify-between lg:w-auto">
                <Link
                  href="/"
                  aria-label="Hirebuddy home"
                  className="flex items-center space-x-2 text-hb-text"
                >
                  <Logo />
                </Link>
                <button
                  onClick={() => setMenuState(!menuState)}
                  aria-label={menuState ? "Close menu" : "Open menu"}
                  className="relative z-30 -m-2.5 -mr-4 p-2.5 text-hb-subtle lg:hidden"
                >
                  <Menu className="m-auto size-6 rotate-0 scale-100 opacity-100 transition group-data-[state=active]:-rotate-180 group-data-[state=active]:scale-0 group-data-[state=active]:opacity-0" />
                  <X className="absolute inset-0 m-auto size-6 rotate-180 scale-0 opacity-0 transition group-data-[state=active]:rotate-0 group-data-[state=active]:scale-100 group-data-[state=active]:opacity-100" />
                </button>
              </div>

              <div className="group-data-[state=active]:block mb-4 hidden w-full flex-wrap items-center justify-end space-y-8 rounded-3xl border border-hb-border bg-white/90 p-6 shadow-2xl shadow-primary-500/10 transition lg:m-0 lg:flex lg:w-auto lg:flex-nowrap lg:gap-8 lg:space-y-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:shadow-none">
                <div className="lg:pr-6">
                  <ul className="space-y-6 text-base lg:flex lg:gap-9 lg:space-y-0 lg:text-sm">
                    {menuItems.map((item) => (
                      <li key={item.name}>
                        <Link
                          href={item.href}
                          className="block text-hb-subtle transition hover:text-hb-text"
                        >
                          {item.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex w-full flex-col space-y-3 sm:flex-row sm:items-center sm:gap-3 sm:space-y-0 md:w-fit lg:border-l lg:border-hb-border lg:pl-6">
                  <Button
                    variant="outline"
                    size="sm"
                    className="rounded-full"
                  >
                    Join the waitlist
                  </Button>
                  <Button size="sm" className="rounded-full">
                    Talk to sales
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </header>

      <main>
        <section className="bg-[color:var(--hb-background)]">
          <div className="relative mx-auto flex max-w-6xl flex-col gap-16 px-6 pt-36 pb-24 lg:flex-row lg:items-center lg:gap-20">
            <div className="relative z-10 mx-auto max-w-xl text-center lg:mx-0 lg:w-1/2 lg:text-left">
              <Link
                href="#impact"
                className="mx-auto flex w-fit items-center gap-2 rounded-full border border-hb-border bg-white/70 px-3 py-1 text-xs font-medium uppercase tracking-wide text-hb-subtle transition hover:border-primary-200 hover:text-hb-text lg:mx-0"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-700 text-white shadow-lg shadow-primary-500/30">
                  <Sparkles size={14} />
                </span>
                Hirebuddy mailbox for every candidate
                <ArrowRight size={14} />
              </Link>

              <h1 className="mt-8 text-balance text-4xl font-semibold leading-tight text-hb-text md:text-5xl">
                Give every candidate a <span className="bg-gradient-to-r from-primary-500 via-primary-400 to-primary-600 bg-clip-text text-transparent">Hirebuddy inbox</span> that works nonstop to get them hired.
              </h1>

              <p className="mt-6 text-lg leading-relaxed text-hb-subtle">
                Hirebuddy spins up a recruiter-ready mailbox the instant someone joins your talent network. Our AI agents send tailored outreach from that inbox, nurture conversations, and hand recruiters a warm trail when it&apos;s time to talk.
              </p>

              <div className="mt-10 space-y-6">
                <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl border border-hb-border bg-white/85 p-6 text-center shadow-card backdrop-blur lg:mx-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-hb-subtle">
                    {status === "success" ? "Connected to Hirebuddy" : "Create a mailbox with Google"}
                  </p>
                  {status !== "success" && (
                    <Button
                      onClick={handleGoogleSignup}
                      className="w-full rounded-xl"
                      disabled={isBusy}
                    >
                      {isBusy ? (
                        <span className="flex items-center justify-center gap-2">
                          <Loader2 className="size-4 animate-spin" />
                          Redirecting to Google
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-2">
                          <SendHorizontal className="size-4" />
                          Continue with Google
                        </span>
                      )}
                    </Button>
                  )}
                  {status === "success" && (
                    <div className="w-full rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-700">
                      Signed in as <span className="font-semibold">{mailboxRecord?.email_address ?? mailbox?.email_address}</span>
                    </div>
                  )}
                  <p className="text-xs text-hb-subtle/70">
                    We never expose mailbox credentials here—Hirebuddy stores them securely after your first sign-in.
                  </p>

                  {status === "success" && (
                    <div className="w-full space-y-4 rounded-xl border border-primary-200 bg-primary-50 p-4 text-left text-sm text-primary-700">
                      <div className="flex items-center gap-2 text-primary-600">
                        <CheckCircle2 className="size-5" />
                        <span className="font-semibold">Mailbox created with Hirebuddy</span>
                      </div>
                      <div className="rounded-lg bg-white p-3 text-hb-text shadow-sm">
                        <dl className="grid grid-cols-[120px_1fr] gap-y-2 text-xs sm:text-sm">
                          <dt className="font-medium text-slate-500">Candidate</dt>
                          <dd className="text-slate-800">{displayName || "New Hirebuddy User"}</dd>
                          <dt className="font-medium text-slate-500">Mailbox</dt>
                          <dd className="text-slate-900">{currentEmail}</dd>
                          <dt className="font-medium text-slate-500">Activated</dt>
                          <dd className="text-slate-800">
                            {createdAt ? new Date(createdAt).toLocaleString() : new Date().toLocaleString()}
                          </dd>
                          <dt className="font-medium text-slate-500">Encrypted password</dt>
                          <dd className="break-all font-mono text-[11px] text-hb-subtle">
                            {mailboxRecord?.encrypted_password ?? "Securely stored in Supabase"}
                          </dd>
                        </dl>
                        <p className="mt-3 text-[11px] text-hb-subtle">
                          Hirebuddy encrypts mailbox credentials using the Hirebuddy key. Admins can decrypt through internal tooling before handing it to the candidate.
                        </p>
                      </div>
                    </div>
                  )}

                  {status === "error" && errorMessage && (
                    <div className="w-full rounded-xl border border-rose-200 bg-rose-50 p-4 text-left text-sm text-rose-700">
                      {errorMessage}
                    </div>
                  )}
                </div>

                <ul className="text-left text-sm text-hb-subtle lg:text-base">
                  <li className="flex items-start gap-3">
                    <span className="mt-1 h-2 w-2 rounded-full bg-primary-500" />
                    Dedicated `hirebox` address is created at first Google signup—no manual provisioning.
                  </li>
                  <li className="mt-3 flex items-start gap-3">
                    <span className="mt-1 h-2 w-2 rounded-full bg-primary-400" />
                    AI agents draft, send, and follow up with recruiters on behalf of each candidate.
                  </li>
                  <li className="mt-3 flex items-start gap-3">
                    <span className="mt-1 h-2 w-2 rounded-full bg-primary-600" />
                    Recruiters hand off seamlessly once interest is confirmed—every thread stays in one place.
                  </li>
                </ul>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-xl lg:mx-0 lg:w-1/2">
              <div className="absolute -left-6 -top-10 h-48 w-48 rounded-full bg-primary-200 blur-3xl" aria-hidden />
              <div className="absolute -right-10 bottom-0 h-56 w-56 rounded-full bg-primary-100 blur-3xl" aria-hidden />
              <div className="relative overflow-hidden rounded-3xl border border-hb-border bg-white shadow-2xl shadow-primary-500/10">
                <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-hb-subtle/80">
                      Hirebuddy Mailbox Created
                    </p>
                    <p className="text-sm font-semibold text-hb-text">
                      {currentEmail}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 text-hb-subtle/70">
                    <span className="text-xs">{status === "success" ? "Live" : "Preview"}</span>
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full",
                        status === "success" ? "bg-emerald-400" : "bg-slate-300"
                      )}
                    />
                  </div>
                </div>
                <div className="space-y-5 px-6 py-8">
                  <div className="rounded-2xl border border-primary-200 bg-primary-50 p-4">
                    <p className="text-xs font-medium uppercase tracking-wide text-primary-600">
                      Automated outreach drafted
                    </p>
                    <p className="mt-2 text-hb-text">
                      “Hi Morgan — {displayName || "Jessica"} just joined Hirebuddy&apos;s data science roster. Her latest project boosted conversion by 37%. Would love to share how she can help your analytics pod.”
                    </p>
                    <div className="mt-4 inline-flex items-center gap-2 text-xs font-medium text-primary-600">
                      <SendHorizontal size={14} />
                      {status === "success" ? "Queued to send" : "Scheduled send"} · AI Agent Atlas
                    </div>
                  </div>
                  <div className="rounded-2xl border border-hb-border bg-white p-4 shadow-sm">
                    <p className="text-xs font-medium uppercase tracking-wide text-hb-subtle">
                      Recruiter Handoff
                    </p>
                    <p className="mt-2 text-sm text-hb-text">
                      Once the recruiter replies, Hirebuddy loops in your talent lead without losing context. All from the candidate&apos;s dedicated inbox.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

const Logo = ({ className }: { className?: string }) => {
  return (
    <div
      className={cn(
        "flex items-center gap-2 text-lg font-semibold tracking-tight text-hb-text",
        className
      )}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 via-primary-400 to-primary-600 text-white shadow-lg shadow-primary-500/30">
        <Mail size={18} />
      </span>
      Hirebuddy Mailbox
    </div>
  );
};
