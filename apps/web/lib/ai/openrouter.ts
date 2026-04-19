import { env } from "@/lib/env";

type OpenRouterMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export async function openRouterJson<T>(messages: OpenRouterMessage[], fallback: T) {
  if (!env.OPENROUTER_API_KEY) {
    return fallback;
  }

  const response = await fetch(`${env.OPENROUTER_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": env.OPENROUTER_APP_URL,
      "X-Title": env.OPENROUTER_APP_NAME
    },
    body: JSON.stringify({
      model: env.OPENROUTER_MODEL,
      response_format: { type: "json_object" },
      messages
    }),
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`OpenRouter request failed with ${response.status}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };

  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    return fallback;
  }

  try {
    return JSON.parse(content) as T;
  } catch {
    return fallback;
  }
}
