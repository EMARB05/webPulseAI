"use server"

export interface Issue {
  type: "error" | "warning" | "success";
  message: string;
}

export interface AnalysisResponse {
  success: boolean;
  data?: {
    url: string;
    score: number;
    summary: string;
    issues: Issue[];
  };
  error?: string;
}

export async function analyzeWebsite(formData: FormData): Promise<AnalysisResponse> {
  let urlInput = formData.get("url") as string;

  if (!urlInput) {
    return { success: false, error: "Por favor, ingresa una URL válida." };
  }

  // 1. Normalizar URL
  let targetUrl = urlInput.trim();
  if (!targetUrl.startsWith("http://") && !targetUrl.startsWith("https://")) {
    targetUrl = `https://${targetUrl}`;
  }

  let parsedUrl: URL;
  try {
    parsedUrl = new URL(targetUrl);
  } catch {
    return { success: false, error: "La URL ingresada no tiene un formato válido." };
  }

  let htmlSnippet = "";

  // 2. Intentar descargar el HTML
  try {
    const response = await fetch(parsedUrl.toString(), {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"
      },
      cache: "no-store"
    });

    if (response.ok) {
      const htmlText = await response.text();
      htmlSnippet = htmlText.slice(0, 4000);
    }
  } catch (e) {
    console.warn(`[WebPulse AI] Fetch directo falló para ${parsedUrl.hostname}.`);
  }

  if (!htmlSnippet) {
    htmlSnippet = `<html><head><title>Auditoría de ${parsedUrl.hostname}</title></head><body><h1>Sitio e-commerce ${parsedUrl.hostname}</h1></body></html>`;
  }

  // 3. Auditoría con Groq (Llama 3.3 - Gratis, Ultra Rápido y Sin Tarjeta)
  try {
    const apiKey = process.env.GROQ_API_KEY;

    if (!apiKey) {
      return { 
        success: false, 
        error: "Falta la clave GROQ_API_KEY en el archivo .env.local" 
      };
    }

    const aiResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          {
            role: "system",
            content: `Eres un experto auditor de e-commerce, accesibilidad (WCAG) y SEO.
            Analiza la URL y el HTML proporcionado. Responde ÚNICAMENTE con un objeto JSON estrictamente válido, sin texto adicional ni bloques markdown (\`\`\`json).
            Estructura requerida:
            {
              "score": <número entre 0 y 100>,
              "summary": "<resumen breve en español de la web>",
              "issues": [
                { "type": "error", "message": "<descripción concreta del problema>" },
                { "type": "warning", "message": "<descripción concreta de la advertencia>" },
                { "type": "success", "message": "<descripción concreta de lo bien implementado>" }
              ]
            }`
          },
          {
            role: "user",
            content: `Analiza la web: ${parsedUrl.toString()} \nHTML snippet: ${htmlSnippet}`
          }
        ],
        response_format: { type: "json_object" }
      })
    });

    const aiData = await aiResponse.json();

    if (aiData.error) {
      return { 
        success: false, 
        error: `Error de Groq API: ${aiData.error.message || "Petición rechazada."}` 
      };
    }

    const rawText = aiData.choices?.[0]?.message?.content;

    if (!rawText) {
      return { success: false, error: "La IA no devolvió contenido para este sitio." };
    }

    const parsedContent = JSON.parse(rawText);

    return {
      success: true,
      data: {
        url: parsedUrl.origin + parsedUrl.pathname,
        score: parsedContent.score,
        summary: parsedContent.summary,
        issues: parsedContent.issues
      }
    };

  } catch (err) {
    console.error("Error en Server Action:", err);
    return { success: false, error: "Ocurrió un fallo al comunicarse con la IA." };
  }
}