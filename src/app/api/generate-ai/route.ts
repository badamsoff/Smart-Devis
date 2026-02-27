import { NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { raw_prompt, type, currency } = body

    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      return NextResponse.json({ error: "Clé API Gemini manquante. Veuillez configurer GEMINI_API_KEY." }, { status: 500 })
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

    const isQuote = type === 'quote'
    const docTitle = isQuote ? 'Devis' : 'Facture'

    const prompt = `
      Tu es un expert en rédaction de documents financiers (${docTitle}) pour des freelances et PME en Afrique.
      Analyse ce texte: "${raw_prompt}".
      
      Génère un ${docTitle} professionnel et structuré.
      ${isQuote ? 'Pour un DEVIS, sois détaillé sur les prestations, le planning et les phases.' : 'Pour une FACTURE, sois précis sur les services rendus et les modalités de paiement.'}

      La réponse doit être au format JSON avec les clés suivantes:
      - client_name (nom du client s'il est mentionné)
      - project_title (un titre court et percutant)
      - introduction (paragraphe d'intro pro et poli)
      - line_items (un tableau d'objets avec: description, quantity, unit_price)
      - planning (phases du projet et délais)
      - conditions (modalités de paiement, validité du ${docTitle}, pénalités éventuelles)
      - budget_total (montant total estimé ou réel)
      - currency (devise: ${currency || 'XOF'})
      - africanContext (un paragraphe court sur l'expertise locale adaptée)

      IMPORTANT:
      1. Les montants dans line_items doivent être cohérents avec le budget mentionné dans le prompt.
      2. Le ton doit être extrêmement professionnel.
      3. Réponds UNIQUEMENT en JSON valide.
    `


    const result = await model.generateContent(prompt)
    const response = await result.response
    const text = response.text()
    
    // Improved JSON extraction
    let aiContent;
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        aiContent = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("No JSON found in response");
      }
    } catch (e) {
      console.error("Failed to parse AI response:", text);
      throw e;
    }

    return NextResponse.json(aiContent)
  } catch (error) {
    console.error('Gemini error:', error)
    return NextResponse.json({ error: 'Erreur lors de la génération IA' }, { status: 500 })
  }
}
