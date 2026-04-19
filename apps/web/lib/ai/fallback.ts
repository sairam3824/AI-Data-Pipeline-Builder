import type {
  AIGenerateTransformResponse,
  AIReviewResponse,
  AISuggestPipelineResponse
} from "@pipeline/types";

export function fallbackSuggestPipeline(goal: string): AISuggestPipelineResponse {
  return {
    goal,
    summary: "Use a source node, one or more cleanup transforms, then a materialized output.",
    recommendedNodes: [
      {
        type: "csvSource",
        label: "Source CSV",
        config: {
          fileId: "",
          delimiter: ",",
          hasHeader: true,
          encoding: "utf-8"
        }
      },
      {
        type: "aiTransform",
        label: "AI Cleanup",
        config: {
          prompt: goal
        }
      },
      {
        type: "jsonOutput",
        label: "JSON Output",
        config: {
          filename: "pipeline-output.json"
        }
      }
    ],
    explanation: "This fallback plan keeps the pipeline minimal while leaving room to inspect AI-generated code before execution.",
    warnings: ["OpenRouter key not configured, so this is a heuristic suggestion."]
  };
}

export function fallbackGenerateTransform(prompt: string): AIGenerateTransformResponse {
  return {
    title: "Generated Cleanup Transform",
    code: [
      "df.columns = [c.strip().lower().replace(' ', '_') for c in df.columns]",
      "if 'email' in df.columns:",
      "    df = df[df['email'].notna()].copy()",
      "if 'full_name' in df.columns:",
      "    parts = df['full_name'].fillna('').str.split(' ', n=1, expand=True)",
      "    df['first_name'] = parts[0]",
      "    df['last_name'] = parts[1].fillna('')",
      "df = df"
    ].join("\n"),
    explanation: `A defensive Pandas transform was generated for: ${prompt}`,
    warnings: ["OpenRouter key not configured, using deterministic fallback code."],
    recommendedNodeType: "pythonCode"
  };
}

export function fallbackExplainTransform(code: string) {
  return {
    title: "Transform Explanation",
    explanation: `This code sanitizes columns and applies row/column mutations to df. It ends by keeping the transformed DataFrame in df.`,
    warnings: code.includes("dropna")
      ? ["Rows may be removed when null values are present."]
      : []
  };
}

export function fallbackReviewCode(code: string): AIReviewResponse {
  const issues = [];

  if (/\bimport\s+(os|sys|subprocess|socket|shutil|pathlib)\b/.test(code)) {
    issues.push({
      severity: "high" as const,
      message: "Dangerous module import detected.",
      suggestion: "Remove restricted imports and keep the transform in-memory."
    });
  }

  if (/\b(eval|exec|open|compile|__import__)\s*\(/.test(code)) {
    issues.push({
      severity: "high" as const,
      message: "Dangerous builtin detected.",
      suggestion: "Replace dynamic execution or file access with vectorized Pandas logic."
    });
  }

  return {
    summary: issues.length
      ? "Potential safety issues found."
      : "No obvious safety issues were detected in the fallback review.",
    issues,
    safeToRun: issues.length === 0
  };
}
