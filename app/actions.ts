"use server";

import { generateObject } from "ai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { z } from "zod";

const google = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY || "",
});

export async function analyzeDiaryContent(diaryText: string) {
  try {
    const { object } = await generateObject({
      model: google("gemini-3.1-flash-lite-preview"),
      schema: z.object({
        title: z.string().describe("일기의 내용을 가장 잘 요약하는 감성적이고 짧은 제목 (15자 이내)."),
        emotion: z.enum(["happy", "sad", "angry", "surprised", "calm"]).describe("The detected most dominant emotion from the text."),
        analysis: z.string().describe("따뜻하고 공감되는 감성 분석 결과를 한국어로 작성 (3~4문장 정도)."),
      }),
      prompt: `다음은 사용자가 오늘 하루에 대해 작성한 일기입니다. 이 일기를 분석하여 어울리는 제목을 지어주고, 사용자의 주요 감정을 하나 선택하고, 사용자에게 공감과 위로, 혹은 응원을 전하는 분석 코멘트를 작성해주세요.
      
일기 내용: "${diaryText}"`,
    });

    return {
      success: true,
      title: object.title,
      emotion: object.emotion,
      analysis: object.analysis,
    };
  } catch (error) {
    console.error("AI Analysis Error:", error);
    return {
      success: false,
      error: "분석 중 오류가 발생했습니다.",
    };
  }
}
