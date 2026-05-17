"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, Card, LinkButton } from "@/components/ui";
import type { InterviewSession } from "@/lib/types";
import { getSessionLimit } from "@/lib/plans";

interface SafeUser {
  id: string;
  name: string;
  email: string;
  plan: string;
  sessionsUsedThisMonth: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<SafeUser | null>(null);
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => {
        if (r.status === 401) {
          router.replace("/login");
          return null;
        }
        return r.json();
      })
      .then((d) => {
        if (d) {
          setUser(d.user);
          setSessions(d.sessions);
        }
        setLoading(false);
      });
  }, [router]);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-slate-400">
        Loading…
      </div>
    );
  }

  if (!user) return null;

  const limit = getSessionLimit(user.plan as "free" | "premium" | "professional" | "enterprise");
  const limitLabel =
    limit === Infinity ? "Unlimited" : `${user.sessionsUsedThisMonth} / ${limit}`;

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Hello, {user.name.split(" ")[0]}</h1>
          <p className="mt-1 text-slate-400">
            Plan: <span className="capitalize text-indigo-300">{user.plan}</span> · Sessions
            this month: {limitLabel}
          </p>
        </div>
        <LinkButton href="/setup">New mock interview</LinkButton>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-slate-500">Total interviews</p>
          <p className="mt-1 text-3xl font-bold text-white">{sessions.length}</p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Completed</p>
          <p className="mt-1 text-3xl font-bold text-white">
            {sessions.filter((s) => s.status === "completed").length}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Avg. score</p>
          <p className="mt-1 text-3xl font-bold text-white">
            {sessions.filter((s) => s.report).length
              ? Math.round(
                  sessions
                    .filter((s) => s.report)
                    .reduce((a, s) => a + (s.report?.overallScore ?? 0), 0) /
                    sessions.filter((s) => s.report).length
                )
              : "—"}
          </p>
        </Card>
      </div>

      <h2 className="mt-12 text-xl font-semibold text-white">Recent sessions</h2>
      {sessions.length === 0 ? (
        <Card className="mt-4 text-center text-slate-400">
          <p>No interviews yet. Start your first mock session!</p>
          <LinkButton href="/setup" className="mt-4">
            Set up interview
          </LinkButton>
        </Card>
      ) : (
        <ul className="mt-4 space-y-3">
          {sessions.map((s) => (
            <li key={s.id}>
              <Card className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-white">{s.context.jobTitle}</p>
                  <p className="text-sm text-slate-500">
                    {new Date(s.createdAt).toLocaleDateString()} ·{" "}
                    <span className="capitalize">{s.status}</span>
                    {s.report && ` · Score ${s.report.overallScore}`}
                  </p>
                </div>
                <div className="flex gap-2">
                  {s.status === "active" && (
                    <Link href={`/interview/${s.id}`}>
                      <Button variant="secondary">Continue</Button>
                    </Link>
                  )}
                  {s.report ? (
                    <Link href={`/report/${s.id}`}>
                      <Button>View report</Button>
                    </Link>
                  ) : s.status === "completed" ? (
                    <Link href={`/report/${s.id}`}>
                      <Button>Generate report</Button>
                    </Link>
                  ) : null}
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}

      {user.plan === "free" && (
        <Card className="mt-10 border-indigo-500/30 bg-indigo-500/5">
          <h3 className="font-semibold text-white">Upgrade for unlimited practice</h3>
          <p className="mt-2 text-sm text-slate-400">
            Premium gives unlimited sessions, advanced reports, and industry modules.
          </p>
          <LinkButton href="/pricing" variant="secondary" className="mt-4">
            View plans
          </LinkButton>
        </Card>
      )}
    </div>
  );
}
