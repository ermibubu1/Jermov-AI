"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Card, Textarea } from "@/components/ui";
import { speakText, stopSpeaking, VoiceInput } from "@/components/voice-input";
import type { InterviewMessage, InterviewSession } from "@/lib/types";

export default function InterviewPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [answer, setAnswer] = useState("");
  const [hint, setHint] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  const spokeRef = useRef<string>("");

  const loadSession = useCallback(async () => {
    const res = await fetch(`/api/interview/${id}`);
    if (res.status === 401) {
      router.replace("/login");
      return;
    }
    if (!res.ok) {
      setError("Session not found");
      return;
    }
    const data = await res.json();
    setSession(data.session);
    if (data.session.status === "completed" && data.session.report) {
      router.replace(`/report/${id}`);
    }
  }, [id, router]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const lastQuestion = session?.messages
    .filter((m: InterviewMessage) => m.role === "interviewer")
    .at(-1)?.content;

  useEffect(() => {
    if (lastQuestion && lastQuestion !== spokeRef.current) {
      spokeRef.current = lastQuestion;
      speakText(lastQuestion);
    }
  }, [lastQuestion]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [session?.messages]);

  async function submitAnswer() {
    if (!answer.trim() || !session) return;
    stopSpeaking();
    setLoading(true);
    setError("");
    setHint(null);

    const res = await fetch("/api/interview/respond", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: session.id, answer: answer.trim() }),
    });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error || "Failed to send answer");
      return;
    }

    setSession(data.session);
    setAnswer("");
    if (data.hint) setHint(data.hint);

    if (data.isComplete) {
      const reportRes = await fetch("/api/interview/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: session.id }),
      });
      const reportData = await reportRes.json();
      if (reportRes.ok) {
        router.push(`/report/${session.id}`);
      }
    }
  }

  if (!session && !error) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-slate-400">
        Loading interview…
      </div>
    );
  }

  if (error && !session) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center text-red-400">
        {error}
      </div>
    );
  }

  if (!session) return null;

  const progress = Math.min(
    100,
    Math.round((session.questionCount / session.maxQuestions) * 100)
  );

  return (
    <div className="mx-auto flex max-w-3xl flex-col px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white">{session.context.jobTitle}</h1>
          <p className="text-sm text-slate-500">Mock interview in progress</p>
        </div>
        <div className="text-right text-sm text-slate-400">
          Q {session.questionCount} / {session.maxQuestions}
          <div className="mt-1 h-2 w-24 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      <Card className="flex max-h-[50vh] min-h-[320px] flex-col overflow-hidden">
        <div className="flex-1 space-y-4 overflow-y-auto p-2">
          {session.messages.map((m, i) => (
            <div
              key={`${m.timestamp}-${i}`}
              className={`flex ${m.role === "candidate" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                  m.role === "candidate"
                    ? "bg-indigo-600 text-white"
                    : "border border-slate-700 bg-slate-800/80 text-slate-100"
                }`}
              >
                {m.role === "interviewer" && (
                  <span className="mb-1 block text-xs font-medium text-indigo-300">
                    Interviewer
                  </span>
                )}
                {m.content}
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>
      </Card>

      {hint && (
        <p className="mt-3 rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-3 py-2 text-sm text-indigo-200">
          💡 {hint}
        </p>
      )}

      {session.status === "active" && (
        <div className="mt-6 space-y-3">
          <Textarea
            rows={4}
            placeholder="Type your answer, or use voice…"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            disabled={loading}
          />
          <div className="flex flex-wrap items-center gap-3">
            <VoiceInput
              value={answer}
              onChange={setAnswer}
              disabled={loading}
            />
            <Button onClick={submitAnswer} disabled={loading || !answer.trim()}>
              {loading ? "Sending…" : "Submit answer"}
            </Button>
            {lastQuestion && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => speakText(lastQuestion)}
              >
                Replay question
              </Button>
            )}
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
        </div>
      )}
    </div>
  );
}
