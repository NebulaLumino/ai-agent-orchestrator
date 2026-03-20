import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";

const client = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY || "",
});

export async function POST(req: NextRequest) {
  try {
    const { task, agents } = await req.json();

    if (!task || !agents || agents.length === 0) {
      return NextResponse.json({ error: "Task and at least one agent are required." }, { status: 400 });
    }

    // Simulate multi-agent orchestration: each agent processes the task sequentially
    const results: Array<{ agent: string; role: string; thinking: string; output: string }> = [];

    for (const agent of agents) {
      const prompt = `You are a "${agent.role}" agent on a multi-agent team.

Your team is working on this task: ${task}

Your role description: ${agent.description || agent.role}

Following your role:
1. Briefly describe what you are thinking about this task (1-2 sentences).
2. Then produce your specific contribution to the task.

Be collaborative — build on or acknowledge what previous agents might have contributed, even if you don't see their output directly.`;

      const thinkingPrompt = `You are a "${agent.role}" agent. Think step by step about this task: ${task}

Describe your thinking process briefly — what approach will you take? (1-2 sentences)`;

      const thinkingCompletion = await client.chat.completions.create({
        model: "deepseek-chat",
        messages: [{ role: "user", content: thinkingPrompt }],
        max_tokens: 150,
        temperature: 0.5,
      });

      const thinking = thinkingCompletion.choices[0]?.message?.content || "";

      const outputCompletion = await client.chat.completions.create({
        model: "deepseek-chat",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 400,
        temperature: 0.7,
      });

      const output = outputCompletion.choices[0]?.message?.content || "";

      results.push({ agent: agent.name, role: agent.role, thinking, output });
    }

    // Synthesize: a final agent reviews all outputs
    const synthesisPrompt = `You are a team lead synthesizing the work of multiple AI agents. Review their outputs and create a unified final result.

ORIGINAL TASK: "${task}"

AGENT OUTPUTS:
${results.map((r) => `--- ${r.role} (${r.agent}) ---\n${r.output}`).join("\n\n")}

Create a final synthesis that:
1. Acknowledges the best parts of each agent's contribution
2. Resolves any conflicts or contradictions
3. Presents the final unified output
4. Identifies any remaining gaps or next steps`;

    const synthesisCompletion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [{ role: "user", content: synthesisPrompt }],
      max_tokens: 600,
      temperature: 0.65,
    });

    const synthesis = synthesisCompletion.choices[0]?.message?.content || "";

    return NextResponse.json({ results, synthesis });
  } catch (err: unknown) {
    console.error(err);
    return NextResponse.json({ error: "Failed to orchestrate agents." }, { status: 500 });
  }
}
