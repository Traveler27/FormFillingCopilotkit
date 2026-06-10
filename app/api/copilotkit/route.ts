import { CopilotRuntime, OpenAIAdapter, copilotRuntimeNextJSAppRouterEndpoint } from "@copilotkit/runtime";
import { createOpenAI } from "@ai-sdk/openai";
import OpenAI from "openai";

/**
 * Custom adapter that forces the Chat Completions API (.chat()) instead of
 * the default Responses API. DeepSeek / OpenAI-compatible providers do not
 * support the Responses API and return 404 "Not Found".
 */
class DeepSeekAdapter extends OpenAIAdapter {
  override getLanguageModel() {
    return createOpenAI({
      baseURL: this.openai?.baseURL,
      apiKey: this.openai?.apiKey ?? undefined,
    }).chat(this.model);
  }
}

const openai = new OpenAI({
  baseURL: "https://api.deepseek.com/v1",
  apiKey: process.env.DEEPSEEK_API_KEY,
});

const adapter = new DeepSeekAdapter({
  model: "deepseek-v4-flash",
  openai,
});

const runtime = new CopilotRuntime({});

export const POST = async (req: Request) => {
  const { handleRequest } = copilotRuntimeNextJSAppRouterEndpoint({
    runtime,
    serviceAdapter: adapter,
    endpoint: "/api/copilotkit",
  });
  return handleRequest(req);
};