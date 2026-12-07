import { z } from "zod";
import { answerQuestion } from "@/legal/engine";
import { UserContextSchema } from "@/legal/types";

const AskRequest = z.object({
  question: z.string().trim().min(3, "Please enter a question.").max(2000, "Please keep questions under 2,000 characters."),
  context: UserContextSchema,
});

/**
 * Privacy: the question text is processed in memory and never logged or stored.
 * Errors are reported without echoing request content.
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = AskRequest.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid request." }, { status: 400 });
  }
  try {
    const result = answerQuestion(parsed.data);
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch {
    console.error("ask: engine failure (request content withheld)");
    return Response.json({ error: "We couldn't check the official sources just now. Please try again." }, { status: 500 });
  }
}
