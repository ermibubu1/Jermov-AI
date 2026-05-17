"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, Card, Input, Label, Textarea } from "@/components/ui";

export default function SetupPage() {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [jobTitle, setJobTitle] = useState("");
  const [industry, setIndustry] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [requiredSkills, setRequiredSkills] = useState("");
  const [resumeText, setResumeText] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => {
        if (!d.user) router.replace("/login");
        setAiEnabled(d.aiEnabled ?? true);
        setAuthChecked(true);
      });
  }, [router]);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setResumeText(text.slice(0, 50000));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/interview/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobTitle,
        industry: industry || undefined,
        jobDescription,
        requiredSkills,
        resumeText,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Could not start interview");
      return;
    }
    router.push(`/interview/${data.session.id}`);
  }

  if (!authChecked) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-slate-400">
        Loading…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold text-white">Set up your mock interview</h1>
      <p className="mt-2 text-slate-400">
        We tailor questions to your CV and target role. Paste text from your résumé
        or upload a .txt file.
      </p>
      {!aiEnabled && (
        <p className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          Demo mode: add <code className="text-amber-100">OPENAI_API_KEY</code> to{" "}
          <code className="text-amber-100">.env</code> for full AI personalization.
        </p>
      )}
      <Card className="mt-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <Label htmlFor="jobTitle">Target job title</Label>
            <Input
              id="jobTitle"
              placeholder="e.g. Software Engineer Intern"
              required
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="industry">Industry (optional)</Label>
            <Input
              id="industry"
              placeholder="e.g. Technology, Finance, Consulting"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="jobDescription">Job description</Label>
            <Textarea
              id="jobDescription"
              rows={5}
              required
              placeholder="Paste the full job posting…"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="skills">Required skills</Label>
            <Textarea
              id="skills"
              rows={3}
              required
              placeholder="e.g. Python, teamwork, problem-solving"
              value={requiredSkills}
              onChange={(e) => setRequiredSkills(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="resume">Your CV / résumé</Label>
            <input
              id="resume-file"
              type="file"
              accept=".txt,.md,.text"
              className="mb-2 block text-sm text-slate-400 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-500/20 file:px-4 file:py-2 file:text-indigo-300"
              onChange={handleFile}
            />
            <Textarea
              id="resume"
              rows={8}
              required
              placeholder="Paste your CV content here…"
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
            />
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? "Preparing interview…" : "Start mock interview"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
