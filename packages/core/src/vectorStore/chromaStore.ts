// This file is deprecated as we've moved to HNSWLib
// Keeping it for reference but not using it in the codebase

/*
import { Chroma } from "@langchain/community/vectorstores/chroma";
import { Document } from "@langchain/core/documents";
import { config } from "../config/env.js";
import { OpenAIEmbeddings } from "@langchain/openai";

export async function storeDocuments(documents: Array<{ id: string; content: string }>) {
  const docs = documents.map(
    (doc) =>
      new Document({
        pageContent: doc.content,
        metadata: { id: doc.id },
      })
  );

  const vectorStore = await Chroma.fromDocuments(docs, new OpenAIEmbeddings());
  return vectorStore;
}

export async function queryDocuments(query: string, k: number = 4) {
  const vectorStore = await Chroma.load();
  const results = await vectorStore.similaritySearch(query, k);
  return results;
}
*/
