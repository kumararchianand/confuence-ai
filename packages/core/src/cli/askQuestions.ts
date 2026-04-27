import inquirer from "inquirer";
import { getAnswer } from "../retrevier.js";

export async function askQuestions() {
  const argQuestion = process.argv[2];
  if (argQuestion) {
    try {
      console.log("Embedding query...");
      const answer = await getAnswer(argQuestion);
      console.log("Embedding complete.");
      console.log("\nAnswer:", answer, "\n");
    } catch (error) {
      console.error("\nError getting answer:", error);
    }
    process.exit(0);
  }

  console.log("\nWelcome to Confluence AI! Ask me anything about your confluence pages.");
  console.log("Type 'exit' to quit.\n");

  while (true) {
    const { question } = await inquirer.prompt([
      {
        type: "input",
        name: "question",
        message: "Your question:",
      },
    ]);

    if (question.toLowerCase() === "exit") {
      console.log("\nThank you for using Confluence AI! Goodbye!");
      process.exit(0);
    }

    try {
      const answer = await getAnswer(question);
      console.log("\nAnswer:", answer, "\n");
    } catch (error) {
      console.error("\nError getting answer:", error);
      console.log("\nPlease try again with a different question.\n");
    }
  }
}

askQuestions();
