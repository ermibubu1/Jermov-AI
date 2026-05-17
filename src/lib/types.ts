export type PlanId = "free" | "premium" | "professional" | "enterprise";

export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  plan: PlanId;
  sessionsUsedThisMonth: number;
  createdAt: string;
}

export type MessageRole = "interviewer" | "candidate" | "system";

export interface InterviewMessage {
  role: MessageRole;
  content: string;
  timestamp: string;
}

export interface InterviewContext {
  jobTitle: string;
  jobDescription: string;
  requiredSkills: string;
  resumeText: string;
  industry?: string;
}

export type InterviewStatus = "active" | "completed";

export interface InterviewSession {
  id: string;
  userId: string;
  context: InterviewContext;
  messages: InterviewMessage[];
  status: InterviewStatus;
  questionCount: number;
  maxQuestions: number;
  createdAt: string;
  completedAt?: string;
  report?: InterviewReport;
}

export interface InterviewReport {
  overallScore: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  strategies: string[];
  communicationNotes: string;
  questionBreakdown: { question: string; feedback: string; score: number }[];
}
