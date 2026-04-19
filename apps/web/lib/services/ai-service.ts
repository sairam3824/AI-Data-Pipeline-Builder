import {
  aiGenerateTransformResponseSchema,
  aiReviewResponseSchema,
  aiSuggestPipelineResponseSchema
} from "@pipeline/types";

import {
  fallbackExplainTransform,
  fallbackGenerateTransform,
  fallbackReviewCode,
  fallbackSuggestPipeline
} from "@/lib/ai/fallback";
import { openRouterJson } from "@/lib/ai/openrouter";
import {
  explainTransformSystemPrompt,
  generateTransformSystemPrompt,
  reviewCodeSystemPrompt,
  suggestPipelineSystemPrompt
} from "@/lib/ai/prompts";

export const aiService = {
  async suggestPipeline(goal: string) {
    const fallback = fallbackSuggestPipeline(goal);
    const result = await openRouterJson(
      [
        { role: "system", content: suggestPipelineSystemPrompt },
        { role: "user", content: goal }
      ],
      fallback
    );

    return aiSuggestPipelineResponseSchema.parse(result);
  },

  async generateTransform(prompt: string, currentColumns: string[] = []) {
    const fallback = fallbackGenerateTransform(prompt);
    const result = await openRouterJson(
      [
        { role: "system", content: generateTransformSystemPrompt },
        {
          role: "user",
          content: JSON.stringify({
            prompt,
            currentColumns
          })
        }
      ],
      fallback
    );

    return aiGenerateTransformResponseSchema.parse(result);
  },

  async explainTransform(code: string) {
    const fallback = fallbackExplainTransform(code);
    return openRouterJson(
      [
        { role: "system", content: explainTransformSystemPrompt },
        { role: "user", content: code }
      ],
      fallback
    );
  },

  async reviewCode(code: string) {
    const fallback = fallbackReviewCode(code);
    const result = await openRouterJson(
      [
        { role: "system", content: reviewCodeSystemPrompt },
        { role: "user", content: code }
      ],
      fallback
    );

    return aiReviewResponseSchema.parse(result);
  }
};
