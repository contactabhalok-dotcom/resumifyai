import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { currentData, command } = await req.json();

    if (!command) {
      return NextResponse.json({ error: "No command provided" }, { status: 400 });
    }

    const groqApiKey = process.env.GROQ_API_KEY;
    if (!groqApiKey) {
      return NextResponse.json({ error: "Groq API key not configured" }, { status: 500 });
    }

    const prompt = `
      You are an expert Resume Editor AI. Your task is to update the current resume JSON data based on the user's voice command.
      
      Current Resume Data:
      ${JSON.stringify(currentData, null, 2)}
      
      User Voice Command:
      "${command}"
      
      Instructions:
      1. Interpret the user's command to modify the resume data.
      2. If the user wants to add something (like a skill or experience), add it.
      3. If the user wants to change something (like email or summary), update it.
      4. If the user wants to delete something, remove it.
      5. MAINTAIN THE SAME JSON STRUCTURE.
      6. For new experience or education, try to infer professional language if the user is casual.
      7. Return ONLY the updated JSON object. No explanations or extra text.
      8. If the command is unclear, return the original data.
      
      Updated JSON:
    `;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${groqApiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: "You are a professional resume editor. You output only valid JSON.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        response_format: { type: "json_object" },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Groq API error:", data);
      return NextResponse.json({ error: "Failed to update resume" }, { status: response.status });
    }

    try {
        const updatedData = JSON.parse(data.choices[0].message.content);
        return NextResponse.json(updatedData);
    } catch (e) {
        console.error("JSON parse error:", e);
        return NextResponse.json({ error: "Invalid JSON returned from AI" }, { status: 500 });
    }
  } catch (error) {
    console.error("Voice edit error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
