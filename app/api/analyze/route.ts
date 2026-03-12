import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM_PROMPT = `You are an expert forensic document analyst with 20 years of experience. Analyze the provided document and extract all critical information. Return ONLY a valid JSON object with no markdown, no explanation, no extra text — just the raw JSON. Use this exact structure: { timeline: [ { date: string, event: string, people: string[], location: string } ], people: [ { name: string, role: string, mentions: number, significance: string } ], locations: [ { name: string, type: string, mentions: number } ], summary: string, key_findings: string[] }. Be thorough and precise. Extract every named person, every date, every location, every significant event. For dates, use the format found in the document or write Date Unknown. For the summary write 2-3 clear paragraphs. For key_findings provide exactly 5 bullet points of the most important facts.`;

async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  try {
    // Dynamic import to avoid issues with SSR
    const pdfParse = (await import("pdf-parse")).default;
    const data = await pdfParse(buffer);
    return data.text;
  } catch (err) {
    console.error("PDF parse error:", err);
    return "";
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check paywall
    const adminClient = createAdminClient();
    const { data: profile } = await adminClient
      .from("profiles")
      .select("subscription_status")
      .eq("id", user.id)
      .single();

    const { count: analysisCount } = await adminClient
      .from("analyses")
      .select("id", { count: "exact", head: true })
      .eq("case_id", req.url); // will be replaced below after parsing

    // Parse form data
    const formData = await req.formData();
    const caseId = formData.get("case_id") as string;
    const files = formData.getAll("files") as File[];

    if (!caseId || files.length === 0) {
      return NextResponse.json({ error: "Missing case_id or files" }, { status: 400 });
    }

    // Check how many analyses this user has done total
    const { count: totalAnalyses } = await adminClient
      .from("analyses")
      .select("id", { count: "exact", head: true })
      .in(
        "case_id",
        (
          await adminClient
            .from("cases")
            .select("id")
            .eq("user_id", user.id)
        ).data?.map((c: { id: string }) => c.id) ?? []
      );

    if (
      (totalAnalyses ?? 0) >= 1 &&
      profile?.subscription_status !== "active"
    ) {
      return NextResponse.json(
        { error: "Free analysis limit reached. Please upgrade to continue." },
        { status: 402 }
      );
    }

    // Extract text from all files
    let combinedText = "";
    const documentRecords = [];

    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      let text = "";

      if (file.type === "application/pdf" || file.name.endsWith(".pdf")) {
        text = await extractTextFromPDF(buffer);
      } else {
        text = buffer.toString("utf-8");
      }

      combinedText += `\n\n--- Document: ${file.name} ---\n\n${text}`;
      documentRecords.push({
        case_id: caseId,
        file_name: file.name,
        file_size: file.size,
        raw_text: text,
      });
    }

    // Save documents to Supabase
    await adminClient.from("documents").insert(documentRecords);

    // Call Claude API
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 8192,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: "user",
          content: `Analyze the following case documents and return the JSON analysis:\n\n${combinedText.slice(0, 100000)}`,
        },
      ],
    });

    const rawContent = message.content[0];
    if (rawContent.type !== "text") {
      throw new Error("Unexpected response type from Claude");
    }

    // Parse JSON response
    let analysis;
    try {
      const jsonStr = rawContent.text.trim();
      analysis = JSON.parse(jsonStr);
    } catch {
      // Try to extract JSON from the response
      const match = rawContent.text.match(/\{[\s\S]*\}/);
      if (!match) throw new Error("Could not parse AI response as JSON");
      analysis = JSON.parse(match[0]);
    }

    // Save analysis to Supabase
    const { data: savedAnalysis, error: analysisError } = await adminClient
      .from("analyses")
      .insert({
        case_id: caseId,
        timeline: analysis.timeline ?? [],
        people: analysis.people ?? [],
        locations: analysis.locations ?? [],
        summary: analysis.summary ?? "",
        key_findings: analysis.key_findings ?? [],
      })
      .select()
      .single();

    if (analysisError) {
      throw new Error("Failed to save analysis: " + analysisError.message);
    }

    // Update case status to complete
    await adminClient
      .from("cases")
      .update({ status: "complete" })
      .eq("id", caseId);

    return NextResponse.json({ success: true, analysis: savedAnalysis });
  } catch (err) {
    console.error("Analyze error:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Analysis failed" },
      { status: 500 }
    );
  }
}
