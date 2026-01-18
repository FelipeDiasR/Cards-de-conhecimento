
import { GoogleGenAI, Type } from "@google/genai";

export async function explainConcept(question: string, answer: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Pergunta: ${question}\nResposta Correta: ${answer}\nO aluno pediu uma explicação detalhada.`,
      config: {
        systemInstruction: "Você é um professor especialista. Explique o conceito de forma simples, use uma analogia prática e destaque por que esse conhecimento é importante para o mercado de trabalho.",
      }
    });
    return response.text || "Não foi possível gerar uma explicação no momento.";
  } catch (error) {
    return "Erro ao conectar com o tutor de IA.";
  }
}

export async function gradeStudentAnswer(question: string, correctAnswer: string, userAnswer: string): Promise<{ score: number; feedback: string }> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Pergunta: ${question}\nGabarito: ${correctAnswer}\nResposta do Aluno: ${userAnswer}`,
      config: {
        systemInstruction: "Avale a resposta do aluno tecnicamente. Seja justo: se ele explicou o conceito com as próprias palavras mas acertou a essência, dê nota alta. Retorne JSON com 'score' (0-100) e 'feedback' (uma frase curta incentivadora ou corretiva).",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            feedback: { type: Type.STRING }
          },
          required: ["score", "feedback"]
        }
      }
    });
    return JSON.parse(response.text || '{"score": 0, "feedback": "Erro na análise"}');
  } catch (error) {
    return { score: 0, feedback: "A IA está temporariamente indisponível." };
  }
}
