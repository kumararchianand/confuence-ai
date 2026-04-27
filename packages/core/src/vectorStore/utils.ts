import { StoredDocument, IndexMetadata } from "./types.js";
import path from "path";
import fs from "fs";

// Vector operations
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error("Vectors must have the same length");
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  const magnitude = Math.sqrt(normA) * Math.sqrt(normB);
  return magnitude === 0 ? 0 : dotProduct / magnitude;
}

// File operations
export function ensureDirectoryExists(dir: string): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export function loadDocuments(storageDir: string): StoredDocument[] {
  const filePath = path.join(storageDir, "documents.json");
  console.log("loadDocuments filePath:", filePath);
  if (!fs.existsSync(filePath)) {
    return [];
  }
  const content = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(content);
}

export function saveDocuments(storageDir: string, documents: StoredDocument[]): void {
  ensureDirectoryExists(storageDir);
  const filePath = path.join(storageDir, "documents.json");
  fs.writeFileSync(filePath, JSON.stringify(documents, null, 2));
}

export function loadMetadata(storageDir: string): IndexMetadata {
  const filePath = path.join(storageDir, "metadata.json");
  if (!fs.existsSync(filePath)) {
    return {
      lastUpdated: new Date().toISOString(),
      documentCount: 0,
      embeddingDimensions: 0
    };
  }
  const content = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(content);
}

export function saveMetadata(storageDir: string, metadata: IndexMetadata): void {
  ensureDirectoryExists(storageDir);
  const filePath = path.join(storageDir, "metadata.json");
  fs.writeFileSync(filePath, JSON.stringify(metadata, null, 2));
}

// Memory cache for faster lookups
export class DocumentCache {
  private documents: StoredDocument[] | null = null;
  private storageDir: string;

  constructor(storageDir: string) {
    this.storageDir = storageDir;
  }

  load(): StoredDocument[] {
    console.log("DocumentCache.load called, storageDir:", this.storageDir);
    if (!this.documents) {
      this.documents = loadDocuments(this.storageDir);
    }
    return this.documents;
  }

  save(documents: StoredDocument[]): void {
    this.documents = documents;
    saveDocuments(this.storageDir, documents);
  }

  clear(): void {
    this.documents = null;
  }
}
