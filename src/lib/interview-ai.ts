import type {
  InterviewContext,
  InterviewMessage,
  InterviewReport,
} from "./types";
import { getModel, getOpenAIClient, hasOpenAI } from "./openai";

function buildSystemPrompt(ctx: InterviewContext) {
  return `You are an expert professional interviewer conducting a realistic mock interview.

Candidate target role: ${ctx.jobTitle}
Industry focus: ${ctx.industry || "general professional"}

Job description:
${ctx.jobDescription}

Required skills:
${ctx.requiredSkills}

Candidate CV/resume:
${ctx.resumeText.slice(0, 8000)}

Rules:
- Ask ONE question at a time. Be conversational and professional.
- Tailor questions to the CV and job description.
- Use adaptive follow-ups based on previous answers when appropriate.
- Mix behavioral (STAR), technical/role-specific, and situational questions.
- Keep questions concise (1-3 sentences).
- Do not repeat questions already asked.
- Output ONLY the interview question text, no labels or prefixes.`;
}

function demoQuestions(ctx: InterviewContext): string[] {
  return [
    `Thanks for joining. To start, tell me about yourself and why you're interested in the ${ctx.jobTitle} role.`,
    `Walk me through a project from your CV that best demonstrates skills relevant to: ${ctx.requiredSkills.split(",").slice(0, 2).join(", ") || "this role"}.`,
    `Describe a challenging situation at work or university. What was your approach and outcome?`,
    `How do you stay current with trends in ${ctx.industry || "your field"}, and how would that help in this position?`,
    `Where do you see yourself contributing in the first 90 days in this role?`,
    `Do you have any questions for us before we wrap up?`,
  ];
}

export async function generateFirstQuestion(
  ctx: InterviewContext
): Promise<string> {
  if (!hasOpenAI()) {
    return demoQuestions(ctx)[0];
  }

  const client = getOpenAIClient();
  const res = await client.chat.completions.create({
    model: getModel(),
    messages: [
      { role: "system", content: buildSystemPrompt(ctx) },
      {
        role: "user",
        content:
          "Begin the mock interview. Greet the candidate briefly, then ask your first tailored question.",
      },
    ],
    temperature: 0.7,
    max_tokens: 300,
  });

  return (
    res.choices[0]?.message?.content?.trim() ||
    demoQuestions(ctx)[0]
  );
}

export async function generateFollowUp(
  ctx: InterviewContext,
  history: InterviewMessage[],
  questionCount: number,
  maxQuestions: number
): Promise<string> {
  const isLast = questionCount >= maxQuestions - 1;

  if (!hasOpenAI()) {
    const idx = Math.min(questionCount, demoQuestions(ctx).length - 1);
    return isLast
      ? "Thank you for your time today. That concludes our interview — you'll receive your personalized feedback report shortly."
      : demoQuestions(ctx)[idx];
  }

  const transcript = history
    .filter((m) => m.role !== "system")
    .map((m) => `${m.role === "interviewer" ? "Interviewer" : "Candidate"}: ${m.content}`)
    .join("\n\n");

  const client = getOpenAIClient();
  const res = await client.chat.completions.create({
    model: getModel(),
    messages: [
      { role: "system", content: buildSystemPrompt(ctx) },
      {
        role: "user",
        content: isLast
          ? `Interview transcript so far:\n\n${transcript}\n\nThis was the final answer. Close the interview professionally in 2-3 sentences and thank the candidate.`
          : `Interview transcript so far:\n\n${transcript}\n\nAsk the next adaptive follow-up question. Question ${questionCount + 1} of ${maxQuestions}.`,
      },
    ],
    temperature: 0.7,
    max_tokens: 350,
  });

  return (
    res.choices[0]?.message?.content?.trim() ||
    demoQuestions(ctx)[Math.min(questionCount, demoQuestions(ctx).length - 1)]
  );
}

export async function generateReport(
  ctx: InterviewContext,
  history: InterviewMessage[]
): Promise<InterviewReport> {
  const transcript = history
    .filter((m) => m.role !== "system")
    .map((m) => `${m.role === "interviewer" ? "Q" : "A"}: ${m.content}`)
    .join("\n");

  if (!hasOpenAI()) {
    return {
      overallScore: 72,
      summary:
        "You completed a solid mock interview. Your answers showed relevant experience, though some responses could be more structured using the STAR method.",
      strengths: [
        "Clear motivation for the target role",
        "Relevant examples from your background",
        "Professional tone throughout",
      ],
      improvements: [
        "Add measurable outcomes to project examples",
        "Shorten introductions and lead with impact",
        "Prepare 2-3 thoughtful questions for the employer",
      ],
      strategies: [
        "Practice 5 STAR stories aligned to the job description",
        "Research the company and mention specific initiatives",
        "Record yourself answering aloud to improve pacing",
      ],
      communicationNotes:
        "Focus on confident delivery: pause briefly before answering, and end responses with how your experience benefits the employer.",
      questionBreakdown: history
        .filter((m) => m.role === "interviewer")
        .slice(0, 4)
        .map((q, i) => ({
          question: q.content,
          feedback: "Expand with specific metrics and your personal contribution.",
          score: 70 + i * 3,
        })),
    };
  }

  const client = getOpenAIClient();
  const res = await client.chat.completions.create({
    model: getModel(),
    messages: [
      {
        role: "system",
        content: `You are a career coach analyzing a mock interview. Return valid JSON only with this shape:
{
  "overallScore": number (0-100),
  "summary": string,
  "strengths": string[],
  "improvements": string[],
  "strategies": string[],
  "communicationNotes": string,
  "questionBreakdown": [{ "question": string, "feedback": string, "score": number }]
}`,
      },
      {
        role: "user",
        content: `Role: ${ctx.jobTitle}\nSkills: ${ctx.requiredSkills}\n\nTranscript:\n${transcript}`,
      },
    ],
    temperature: 0.4,
    response_format: { type: "json_object" },
    max_tokens: 1500,
  });

  const raw = res.choices[0]?.message?.content || "{}";
  try {
    return JSON.parse(raw) as InterviewReport;
  } catch {
    return {
      overallScore: 70,
      summary: "Interview completed. Review your answers and practice STAR-format responses.",
      strengths: ["Completed full mock session"],
      improvements: ["Add more specific examples"],
      strategies: ["Practice aloud daily"],
      communicationNotes: "Keep refining clarity and confidence.",
      questionBreakdown: [],
    };
  }
}

export async function getRealtimeHint(
  ctx: InterviewContext,
  lastQuestion: string
): Promise<string | null> {
  if (!hasOpenAI()) return null;

  const client = getOpenAIClient();
  const res = await client.chat.completions.create({
    model: getModel(),
    messages: [
      {
        role: "system",
        content:
          "Give ONE brief coaching hint (max 20 words) for answering this interview question. No fluff.",
      },
      {
        role: "user",
        content: `Role: ${ctx.jobTitle}\nQuestion: ${lastQuestion}`,
      },
    ],
    temperature: 0.5,
    max_tokens: 60,
  });

  return res.choices[0]?.message?.content?.trim() || null;
}
