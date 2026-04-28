import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text) {
      return NextResponse.json({ error: "No text provided" }, { status: 400 });
    }

    const groqApiKey = process.env.GROQ_API_KEY;
    if (!groqApiKey) {
      return NextResponse.json({ error: "Groq API key not configured" }, { status: 500 });
    }

    const prompt = `
      You are an expert Executive Resume Writer and Career Coach. 
      Your task is to transform the following raw, spoken text (which may be translated from Hindi/Hinglish) into a highly professional, ATS-optimized resume.
      
      The output MUST be a valid JSON object with the following structure:
      {
        "name": "Full Name",
        "contact": {
          "phone": "Phone Number",
          "email": "Email Address",
          "location": "City, Country"
        },
        "summary": "A powerful, 3-4 sentence professional summary highlighting key strengths, career goals, and value proposition.",
        "skills": ["Industry Skill 1", "Industry Skill 2", "Soft Skill 1", "Tool/Tech 1"],
        "education": [
          {
            "degree": "Degree Name (e.g., Bachelor of Technology)",
            "institution": "University/School",
            "year": "Year of Graduation"
          }
        ],
        "experience": [
          {
            "role": "Job Title",
            "company": "Company Name",
            "duration": "Start Date - End Date",
            "responsibilities": [
              "Action-oriented bullet point starting with a strong verb, detailing an achievement or responsibility.",
              "Quantified achievement if possible (e.g., Improved efficiency by 20%)."
            ]
          }
        ],
        "projects": [
          {
            "name": "Project Name",
            "description": "Professional description of the project, technologies used, and impact."
          }
        ]
      }

      Rules for transformation:
      1. RESEARCH & ENHANCE: Do not just copy the input. Infer the professional context. If the user mentions basic tasks, elevate the language (e.g., "sold things" -> "Managed sales operations and client relations").
      2. FILL GAPS: If certain details (like exact dates or company names) are missing, leave the field empty or omit cleanly without breaking the JSON.
      3. SKILLS EXTRACTION: deeply analyze the text to extract both hard skills (technologies, methodologies) and soft skills. Add relevant industry-standard skills that match their role.
      4. ACTION VERBS: Start every experience/project bullet point with a strong action verb (e.g., Spearheaded, Orchestrated, Developed, Managed).
      5. ATS OPTIMIZATION: Ensure standard terminology is used so Applicant Tracking Systems can easily parse the data.
      
      Raw Spoken Input:
      ${text}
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
            content: "You are a professional resume writer and ATS specialist. You output only valid JSON.",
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
      return NextResponse.json({ error: "Failed to generate resume" }, { status: response.status });
    }

    const resumeData = JSON.parse(data.choices[0].message.content);
    return NextResponse.json(resumeData);
  } catch (error) {
    console.error("Resume generation error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
