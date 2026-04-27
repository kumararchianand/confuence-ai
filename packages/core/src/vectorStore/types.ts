export interface StoredDocument {
  id: string;
  content: string;
  metadata: {
    title: string;
    url: string;
    timestamp: string;
  };
  embedding: number[];
}

export interface IndexMetadata {
  lastUpdated: string;
  documentCount: number;
  embeddingDimensions: number;
}

export interface SearchResult {
  content: string;
  metadata: {
    title: string;
    url: string;
  };
  score: number;
}

export interface VectorStoreOptions {
  storageDir?: string;
  batchSize?: number;
}
