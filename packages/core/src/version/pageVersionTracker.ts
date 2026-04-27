import { join } from "path";
import { readFile, writeFile } from "fs/promises";
import { PageVersion } from "../types/confluence.js";

export class PageVersionTracker {
  private readonly filePath: string = "vector_store/versions.json";

  async loadVersions(): Promise<Record<string, PageVersion>> {
    try {
      const content = await readFile(this.filePath, "utf-8");
      return JSON.parse(content);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") {
        return {};
      }
      throw error;
    }
  }

  async updateVersions(versions: Record<string, PageVersion>): Promise<void> {
    try {
      const currentVersions = await this.loadVersions();
      const updatedVersions = { ...currentVersions, ...versions };
      await writeFile(this.filePath, JSON.stringify(updatedVersions, null, 2));
    } catch (error) {
      console.error("Error updating versions:", error);
      throw error;
    }
  }
}
