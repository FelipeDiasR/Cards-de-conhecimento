
import { GoogleGenAI, Type } from "@google/genai";

export async function explainAnswer(question: string, answer: string): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `PERGUNTA: ${question}\nRESPOSTA DE REFERÊNCIA: ${answer}`,
      config: {
        systemInstruction: "Você é um mentor didático de IA. Explique o conceito de forma profunda, use uma analogia do mundo real e explique o 'porquê'. Não apenas repita a resposta.",
        temperature: 0.8,
      }
    });
    return response.text || "Sem explicação disponível.";
  } catch (error) {
    return "Erro ao consultar a IA.";
  }
}

export async function gradeAnswer(question: string, correctAnswer: string, userAnswer: string): Promise<{ score: number; feedback: string }> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Pergunta: ${question}\nGabarito: ${correctAnswer}\nAluno: ${userAnswer}`,
      config: {
        systemInstruction: "Avale se o aluno entendeu o conceito tecnicamente. Ignore erros de digitação. Dê nota 0-100 e um feedback curto.",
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
    const result = JSON.parse(response.text || '{}');
    return {
      score: result.score ?? 0,
      feedback: result.feedback ?? "Avaliação concluída."
    };
  } catch (error) {
    return { score: 0, feedback: "Erro na análise." };
  }
}
