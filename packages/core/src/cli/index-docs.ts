import { config } from "../config/env.js";
import axios from "axios";
import cliProgress from "cli-progress";
import { upsertDocuments } from "../vectorStore/vectorStore.js";
import type { ConfluencePage, ConfluenceSearchResponse } from "../types/confluence.js";

interface ConfluenceContentResponse {
  results: Array<{
    id: string;
    title: string;
    body?: {
      storage?: {
        value?: string;
      };
    };
    _links: {
      webui?: string;
    };
  }>;
  _links?: {
    next?: string;
  };
}

async function fetchConfluencePages() {
  try {
    const allResults = [];
    let start = 0;
    const limit = 50; // Reduced batch size

    while (true) {
      console.log(`Fetching pages ${start} to ${start + limit}...`);
      
      const response = await axios.get<ConfluenceContentResponse>(
        `${config.confluenceBaseUrl}/content?spaceKey=${config.confluenceSpaceKey}&type=page&status=current&expand=body.storage&limit=${limit}&start=${start}`,
        {
          auth: {
            username: config.confluenceEmail,
            password: config.confluenceApiToken,
          },
        }
      );

      const results = response.data.results;
      if (!results || results.length === 0) {
        console.log("No more pages found.");
        break;
      }

      const validResults = results.filter(page => page.body?.storage?.value);
      allResults.push(...validResults);
      
      console.log(`Retrieved ${validResults.length} valid pages (total: ${allResults.length})`);

      if (results.length < limit) {
        console.log("Reached last batch of pages.");
        break;
      }

      start += limit;
      // Add delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    return allResults;
  } catch (error) {
    console.error("Error fetching pages:", error);
    return [];
  }
}

async function main() {
  console.log("Fetching Confluence pages...");
  const pages = await fetchConfluencePages();

  if (pages.length === 0) {
    console.log("No pages found.");
    return;
  }

  console.log(`Found ${pages.length} total pages. Starting indexing...`);
  const progressBar = new cliProgress.SingleBar(
    {
      format: 'Progress [{bar}] {percentage}% | {value}/{total} pages | ETA: {eta}s',
    },
    cliProgress.Presets.shades_classic
  );

  progressBar.start(pages.length, 0);
  const texts: string[] = [];
  const metadatas: any[] = [];

  for (let i = 0; i < pages.length; i++) {
    // We already filtered for valid pages with content
    texts.push(pages[i].body!.storage!.value!);
    metadatas.push({
      title: pages[i].title,
      id: pages[i].id,
      url: pages[i]._links?.webui || "",
    });
    progressBar.update(i + 1);
  }

  progressBar.stop();

  console.log("\nIndexing documents...");
  await upsertDocuments(texts, metadatas);
  console.log("Indexing complete!");
}

main().catch(console.error);
