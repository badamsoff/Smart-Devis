import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export async function POST(req: Request) {
  try {
    const { image } = await req.json();

    if (!image) {
      return NextResponse.json({ error: "Image is required" }, { status: 400 });
    }

    // Extract base64 data
    const base64Data = image.split(",")[1] || image;

    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
      Extract the following information from this receipt image in JSON format:
      - merchant (string)
      - date (YYYY-MM-DD string)
      - total_amount (number)
      - currency (string, e.g. EUR, USD, XOF)
      - category (string, one of: Food, Travel, Office, Software, Other)
      - description (string summary)

      Only return the JSON object, nothing else.
    `;

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Data,
          mimeType: "image/jpeg", // Assume jpeg/png
        },
      },
    ]);

    const text = result.response.text();
    // Clean JSON output if model adds backticks
    const cleanedText = text.replace(/```json|```/g, "").trim();
    const data = JSON.parse(cleanedText);

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("OCR Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
