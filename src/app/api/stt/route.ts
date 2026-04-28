import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const audioFile = formData.get("file") as Blob;

    if (!audioFile) {
      return NextResponse.json({ error: "No audio file provided" }, { status: 400 });
    }

    const groqApiKey = process.env.GROQ_API_KEY;
    console.log("Using Groq API Key:", `${groqApiKey?.substring(0, 5)}...${groqApiKey?.substring(groqApiKey.length - 4)}`);
    console.log("Key Length:", groqApiKey?.length);
    if (!groqApiKey) {
      return NextResponse.json({ error: "Groq API key not configured" }, { status: 500 });
    }

    // Prepare form data for Groq API
    const groqFormData = new FormData();
    groqFormData.append("file", audioFile, "recording.webm");
    groqFormData.append("model", "whisper-large-v3"); // whisper-large-v3 is better for translation
    groqFormData.append("response_format", "json");

    // Use translations endpoint to automatically translate Hinglish/Hindi to English
    const response = await fetch("https://api.groq.com/openai/v1/audio/translations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${groqApiKey}`,
      },
      body: groqFormData,
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Groq API error status:", response.status);
      console.error("Groq API error data:", JSON.stringify(data, null, 2));
      return NextResponse.json({ 
        error: data.error?.message || "Failed to transcribe audio",
        details: data 
      }, { status: response.status });
    }

    return NextResponse.json({ text: data.text });
  } catch (error) {
    console.error("STT error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
