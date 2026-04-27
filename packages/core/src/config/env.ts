import { z } from "zod";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const configSchema = z.object({
  confluenceEmail: z.string(),
  confluenceApiToken: z.string(),
  confluenceBaseUrl: z.string(),
  confluenceSpaceKey: z.string(),
  ollamaBaseUrl: z.string().default("http://localhost:11434"),
  chromaUrl: z.string().default("http://localhost:8000"),
});

export type Config = z.infer<typeof configSchema>;

export const config: Config = configSchema.parse({
  confluenceEmail: process.env.CONFLUENCE_EMAIL,
  confluenceApiToken: process.env.CONFLUENCE_API_TOKEN,
  confluenceBaseUrl: process.env.CONFLUENCE_BASE_URL,
  confluenceSpaceKey: process.env.CONFLUENCE_SPACE_KEY,
  ollamaBaseUrl: process.env.OLLAMA_BASE_URL,
  chromaUrl: process.env.CHROMA_URL,
});
