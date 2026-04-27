import axios from "axios";
import { config } from "../config/env.js";
import { PageContent } from "../types/confluence.js";

interface ConfluenceResponse {
  results: Array<{
    id: string;
    title: string;
    body: {
      storage: {
        value: string;
      };
    };
    version: {
      number: number;
    };
  }>;
}

function getBasicAuthToken() {
  const credentials = `${config.confluenceEmail}:${config.confluenceApiToken}`;
  return Buffer.from(credentials).toString('base64');
}

function splitTextIntoChunks(text: string, maxChunkSize: number = 500): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  const chunks: string[] = [];
  let currentChunk = '';

  for (const sentence of sentences) {
    if ((currentChunk + sentence).length <= maxChunkSize) {
      currentChunk += sentence;
    } else {
      if (currentChunk) chunks.push(currentChunk.trim());
      currentChunk = sentence;
    }
  }

  if (currentChunk) chunks.push(currentChunk.trim());
  return chunks;
}

export async function loadConfluencePages(): Promise<PageContent[]> {
  try {
    console.log("Loading pages from Confluence space:", config.confluenceSpaceKey);
    
    const response = await axios.get<ConfluenceResponse>(`${config.confluenceBaseUrl}/content`, {
      headers: {
        Authorization: `Basic ${getBasicAuthToken()}`,
        Accept: "application/json",
      },
      params: {
        spaceKey: config.confluenceSpaceKey,
        type: 'page',
        expand: 'body.storage,version',
        limit: 100,
        status: 'current'
      },
    });

    if (response.data && response.data.results) {
      console.log(`Retrieved ${response.data.results.length} pages from Confluence`);
      
      // Strip HTML tags from content to reduce size
      const stripHtml = (html: string) => {
        return html.replace(/<[^>]*>?/gm, ' ')
                  .replace(/\s+/g, ' ')
                  .trim();
      };
      
      // Process each page and create chunks
      const processedPages: PageContent[] = [];
      
      for (const page of response.data.results) {
        const cleanContent = stripHtml(page.body.storage.value);
        const chunks = splitTextIntoChunks(cleanContent);
        
        chunks.forEach((chunk: string, index: number) => {
          processedPages.push({
            id: `${page.id}-${index}`,
            title: `${page.title} (Part ${index + 1})`,
            content: chunk,
            version: page.version.number.toString(),
          });
        });
      }

      console.log(`Created ${processedPages.length} chunks from ${response.data.results.length} pages`);
      return processedPages;
    }

    console.log("No pages found in the Confluence space");
    return [];
  } catch (error) {
    console.error("Error loading Confluence pages:", error);
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response?: { data: any; status: number } };
      console.error("Response data:", axiosError.response?.data);
      console.error("Response status:", axiosError.response?.status);
    }
    throw error;
  }
}
