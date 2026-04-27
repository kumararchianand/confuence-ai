import { Document } from "@langchain/core/documents";
import { StoredDocument, IndexMetadata, SearchResult, VectorStoreOptions } from "./types.js";
import { DocumentCache, cosineSimilarity, loadMetadata, saveMetadata } from "./utils.js";
import path from "path";
import cliProgress from "cli-progress";
import crypto from "crypto";

const storageDir = "/Users/kumanand4/Desktop/LangChainJS/confluence-ai/packages/core/vector_store";
console.log("storageDir for vector_store (hardcoded):", storageDir);
const DEFAULT_OPTIONS: Required<VectorStoreOptions> = {
  storageDir,
  batchSize: 10 // Reduced batch size for reliability
};

let vectorStore: LocalVectorStore | null = null;

import { embeddings } from "../embedding/localEmbedding.js";

export class LocalVectorStore {
  private cache: DocumentCache;
  private options: Required<VectorStoreOptions>;

  constructor(options: VectorStoreOptions = {}) {
    this.options = { ...DEFAULT_OPTIONS, ...options } as Required<VectorStoreOptions>;
    console.log("VectorStore storageDir:", this.options.storageDir);
    this.cache = new DocumentCache(this.options.storageDir);
  }

  async addDocuments(documents: Document[]): Promise<void> {
    const progressBar = new cliProgress.SingleBar({
      format: 'Indexing [{bar}] {percentage}% | {value}/{total} documents | ETA: {eta}s',
      barCompleteChar: '=',
      barIncompleteChar: ' ',
      hideCursor: true
    });

    progressBar.start(documents.length, 0);

    const existingDocs = this.cache.load();
    const metadata = loadMetadata(this.options.storageDir);
    const batchSize = this.options.batchSize;
    
    for (let i = 0; i < documents.length; i += batchSize) {
      const batch = documents.slice(i, Math.min(i + batchSize, documents.length));
      
      // Split documents into chunks before embedding
      const { RecursiveCharacterTextSplitter } = await import("@langchain/textsplitters");
      const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 2000, chunkOverlap: 200 });
      let chunkedDocs: Document[] = [];
      for (const doc of batch) {
        const chunks = await splitter.splitText(doc.pageContent);
        chunkedDocs.push(...chunks.map(chunk => new Document({ pageContent: chunk, metadata: doc.metadata })));
      }

      // Parallel embedding generation for chunks
      const texts = chunkedDocs.map(doc => doc.pageContent);
      console.log("Starting embedding generation for batch of", texts.length, "texts");
      // Limit concurrency to 2 embedding requests at a time
      async function embedWithLimit(texts: string[], limit: number) {
        const results: number[][] = [];
        let idx = 0;
        async function next() {
          if (idx >= texts.length) return;
          const currentIdx = idx++;
          const embedding = await embeddings.embedQuery(texts[currentIdx]);
          results[currentIdx] = embedding;
          await next();
        }
        const runners = Array.from({ length: Math.min(limit, texts.length) }, () => next());
        await Promise.all(runners);
        return results;
      }
      const batchEmbeddings: number[][] = await embedWithLimit(texts, 2);
      console.log("Completed embedding generation for batch");

      const storedDocs: StoredDocument[] = chunkedDocs.map((doc, j) => ({
        id: doc.metadata.id?.toString() || crypto.randomUUID(),
        content: doc.pageContent,
        metadata: {
          title: doc.metadata.title || "",
          url: doc.metadata.url || "",
          timestamp: new Date().toISOString()
        },
        embedding: batchEmbeddings[j]
      }));

      existingDocs.push(...storedDocs);
      progressBar.update(i + batch.length);
    }

    metadata.lastUpdated = new Date().toISOString();
    metadata.documentCount = existingDocs.length;
    metadata.embeddingDimensions = existingDocs[0]?.embedding.length || 0;

    this.cache.save(existingDocs);
    saveMetadata(this.options.storageDir, metadata);

    progressBar.stop();
  }

  async similaritySearch(query: string, k: number = 4): Promise<SearchResult[]> {
    const queryEmbedding = await embeddings.embedQuery(query);
    const documents = this.cache.load();

    console.log("Loaded documents:", documents.length);
    if (documents.length > 0) {
      console.log("Query embedding shape:", Array.isArray(queryEmbedding) ? queryEmbedding.length : typeof queryEmbedding);
      console.log("First doc embedding shape:", Array.isArray(documents[0].embedding) ? documents[0].embedding.length : typeof documents[0].embedding);
      console.log("First doc metadata:", documents[0].metadata);
      console.log("First doc content (truncated):", documents[0].content?.slice(0, 200));
    }

    const results = documents
      .map(doc => ({
        content: doc.content,
        metadata: {
          title: doc.metadata.title,
          url: doc.metadata.url
        },
        score: cosineSimilarity(queryEmbedding, doc.embedding)
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, k);

    console.log("similaritySearch results:", results.map(r => r.score));
    return results;
  }

  async clear(): Promise<void> {
    this.cache.clear();
  }
}

export async function getVectorStore(): Promise<LocalVectorStore> {
  if (!vectorStore) {
    vectorStore = new LocalVectorStore();
  }
  return vectorStore;
}

export async function upsertDocuments(texts: string[], metadatas: object[]): Promise<void> {
  const store = await getVectorStore();
  const documents = texts.map(
    (text, i) => new Document({ pageContent: text, metadata: metadatas[i] })
  );
  await store.addDocuments(documents);
}

export async function similaritySearch(query: string, k: number = 4): Promise<SearchResult[]> {
  const store = await getVectorStore();
  return store.similaritySearch(query, k);
}
