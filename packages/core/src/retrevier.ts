import { Document } from "@langchain/core/documents";
import { getVectorStore, similaritySearch } from "./vectorStore/vectorStore.js";

interface Result {
  pageContent: string;
  metadata: {
    title: string;
    url: string;
  };
}

export async function retrieveRelevantDocuments(
  query: string,
  k: number = 4
): Promise<Result[]> {
  const results = await similaritySearch(query, k);

  return results.map((doc): Result => ({
    pageContent: doc.content,  // Map 'content' to 'pageContent'
    metadata: doc.metadata
  }));
}

export async function getAnswer(query: string, chatHistory?: import("./types/chat.js").ChatMessage[]): Promise<string> {
  console.log("getAnswer called with query:", query);
  // chatHistory is currently unused, but included for future context-aware answers
  try {
    const relevantDocs = await retrieveRelevantDocuments(query);
    if (relevantDocs.length === 0) {
      return "I couldn't find any relevant information to answer your question.";
    }

    // For now, just return the most relevant document
    const mostRelevant = relevantDocs[0];
    return `Based on the information from "${mostRelevant.metadata.title}":\n\n${mostRelevant.pageContent}`;
  } catch (error) {
    console.error("Error getting answer:", error);
    return "Sorry, I encountered an error while trying to answer your question.";
  }
}
