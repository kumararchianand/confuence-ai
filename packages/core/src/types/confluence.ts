interface ConfluenceLinks {
  webui?: string;
}

interface ConfluenceBody {
  storage: {
    value: string;
  };
}

export interface ConfluencePage {
  id: string;
  title: string;
  body: ConfluenceBody;
  _links: ConfluenceLinks;
}

export interface PageContent {
  id: string;
  title: string;
  content: string;
  url?: string;
  version?: string;
}

export interface PageVersion {
  id: string;
  hash: string;
}

export interface ConfluenceSearchResponse {
  results: Array<{
    id: string;
    title: string;
  }>;
}
