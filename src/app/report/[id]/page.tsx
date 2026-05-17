"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, Card, LinkButton } from "@/components/ui";
import type { InterviewSession } from "@/lib/types";

export default function ReportPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/interview/${id}`);
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setLoading(false);
        return;
      }
      setSession(data.session);

      if (!data.session.report && data.session.status === "completed") {
        setGenerating(true);
        const completeRes = await fetch("/api/interview/complete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sessionId: id }),
        });
        const completeData = await completeRes.json();
        if (completeRes.ok) setSession(completeData.session);
        setGenerating(false);
      }
      setLoading(false);
    }
    load();
  }, [id, router]);

  if (loading || generating) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-slate-400">
        <p>{generating ? "Generating your personalized report…" : "Loading…"}</p>
      </div>
    );
  }

  const report = session?.report;
  if (!session || !report) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <p className="text-slate-400">Report not available.</p>
        <LinkButton href="/dashboard" className="mt-4">
          Back to dashboard
        </LinkButton>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="text-center">
        <p className="text-sm uppercase tracking-wide text-indigo-400">
          Personalized report
        </p>
        <h1 className="mt-2 text-3xl font-bold text-white">{session.context.jobTitle}</h1>
        <div className="mt-6 inline-flex h-28 w-28 flex-col items-center justify-center rounded-full border-4 border-indigo-500/50 bg-indigo-500/10">
          <span className="text-4xl font-bold text-white">{report.overallScore}</span>
          <span className="text-xs text-slate-400">/ 100</span>
        </div>
      </div>

      <Card className="mt-10">
        <h2 className="font-semibold text-white">Summary</h2>
        <p className="mt-2 text-slate-300 leading-relaxed">{report.summary}</p>
      </Card>

      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        <Card>
          <h2 className="font-semibold text-emerald-400">Strengths</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            {report.strengths.map((s) => (
              <li key={s}>✓ {s}</li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="font-semibold text-amber-400">Areas to improve</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            {report.improvements.map((s) => (
              <li key={s}>→ {s}</li>
            ))}
          </ul>
        </Card>
      </div>

      <Card className="mt-6">
        <h2 className="font-semibold text-indigo-300">Practice strategies</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-300">
          {report.strategies.map((s) => (
            <li key={s}>• {s}</li>
          ))}
        </ul>
      </Card>

      <Card className="mt-6">
        <h2 className="font-semibold text-white">Communication notes</h2>
        <p className="mt-2 text-sm text-slate-300">{report.communicationNotes}</p>
      </Card>

      {report.questionBreakdown.length > 0 && (
        <div className="mt-8">
          <h2 className="text-xl font-semibold text-white">Question-by-question</h2>
          <ul className="mt-4 space-y-4">
            {report.questionBreakdown.map((q, i) => (
              <li key={i}>
                <Card>
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-sm font-medium text-white">{q.question}</p>
                    <span className="shrink-0 rounded-lg bg-slate-800 px-2 py-1 text-sm font-bold text-indigo-300">
                      {q.score}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-400">{q.feedback}</p>
                </Card>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <LinkButton href="/setup">Practice again</LinkButton>
        <Link href="/dashboard">
          <Button variant="secondary">Dashboard</Button>
        </Link>
      </div>
    </div>
  );
}
