import { loadConfluencePages } from "../loader/confluenceLoader.js";
import { upsertDocuments } from "../vectorStore/vectorStore.js";
import cliProgress from "cli-progress";

export async function indexDocuments() {
  const loadingBar = new cliProgress.SingleBar({
    format: 'Loading documents [{bar}] {percentage}% | {value}/{total} pages',
    barCompleteChar: '=',
    barIncompleteChar: '-',
  });

  const indexingBar = new cliProgress.SingleBar({
    format: 'Indexing documents [{bar}] {percentage}% | {value}/{total} chunks',
    barCompleteChar: '=',
    barIncompleteChar: '-',
  });

  try {
    console.log("Starting document indexing...");
    
    // Load documents from Confluence
    const pages = await loadConfluencePages();
    console.log(`Found ${pages.length} pages to index`);

    // Index documents
    console.log("Indexing documents...");
    indexingBar.start(pages.length, 0);
    
    // Process documents in smaller batches
    const batchSize = 10;
    for (let i = 0; i < pages.length; i += batchSize) {
      const batch = pages.slice(i, i + batchSize);
      const texts = batch.map(page => page.content);
      const metadatas = batch.map(page => ({
        id: page.id,
        title: page.title,
        url: page.url,
        version: page.version
      }));
      await upsertDocuments(texts, metadatas);
      indexingBar.increment(batch.length);
    }

    indexingBar.stop();
    console.log("Document indexing complete!");

  } catch (error) {
    console.error("Error during indexing:", error);
    throw error;
  } finally {
    indexingBar.stop();
  }
}

/**
 * Always run indexing when this script is executed
 */
indexDocuments().catch(err => {
  console.error("Indexing failed:", err);
  process.exit(1);
});
