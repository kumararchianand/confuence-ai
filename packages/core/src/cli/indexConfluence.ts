import { indexDocuments } from "../indexer.js";

async function main() {
  try {
    console.log("Starting indexing process...");
    await indexDocuments();
    console.log("Indexing completed successfully");
  } catch (error) {
    console.error("Error during indexing:", error);
    process.exit(1);
  }
}

main();
