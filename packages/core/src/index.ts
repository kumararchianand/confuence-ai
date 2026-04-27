export { retrieveRelevantDocuments, getAnswer } from "./retrevier.js";
export { upsertDocuments } from "./vectorStore/vectorStore.js";
export type { ChatMessage } from "./types/chat.js";

// CommonJS compatibility for Next.js
try {
  if (typeof module !== "undefined" && module.exports) {
    const { getAnswer, retrieveRelevantDocuments } = await import("./retrevier.js");
    module.exports.getAnswer = getAnswer;
    module.exports.retrieveRelevantDocuments = retrieveRelevantDocuments;
    module.exports.upsertDocuments = (await import("./vectorStore/vectorStore.js")).upsertDocuments;
  }
} catch (e) {
  // Ignore if not in Node.js/CommonJS
}
