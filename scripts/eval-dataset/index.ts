import { Anthropic } from "@anthropic-ai/sdk";
import { writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const GenerateEvalDataset = async () => {
  const client = new Anthropic();

  const response = await client.messages.create({
    model: "claude-opus-4-7",
    max_tokens: 1024,
    messages: [
      {
        role: "user",
        content:
          "Extract the key information from this email: John Smith (john@example.com) is interested in our Enterprise plan and wants to schedule a demo for next Tuesday at 2pm.",
      },
    ],
    output_config: {
      format: {
        type: "json_schema",
        schema: {
          type: "object",
          properties: {
            name: { type: "string" },
            email: { type: "string" },
            plan_interest: { type: "string" },
            demo_requested: { type: "boolean" },
          },
          required: ["name", "email", "plan_interest", "demo_requested"],
          additionalProperties: false,
        },
      },
    },
  });

  console.log(response.content);

  for (const block of response.content) {
    if (block.type === "text") {
      // console.log(block.text);
    }
  }
  // const client = new Anthropic({ baseURL: process.env.ANTHROPIC_BASE_URL });
  // const message = await client.messages.create({
  //   model: "claude-haiku-4-5-20251001",
  //   max_tokens: 1024,
  //   messages: [
  //     {
  //       role: "user",
  //       content: `
  //         Generate a evaluation dataset for a prompt evaluation. The dataset will be used to evaluate prompts
  //         that generate Python, JSON, or Regex specifically for AWS-related tasks. Generate an array of JSON objects,
  //         each representing task that requires Python, JSON, or a Regex to complete.

  //         * Focus on tasks that can be solved by writing a single Python function, a single JSON object, or a regular expression.
  //         * Focus on tasks that do not require writing much code

  //         Please generate 3 objects.
  //       `,
  //     },
  //   ],
  //   output_config: {
  //     format: {
  //       type: "json_schema",
  //       schema: {
  //         type: "array",
  //         items: {
  //           type: "object",
  //           properties: {
  //             task: { type: "string" },
  //           },
  //           required: ["task"],
  //           additionalProperties: false,
  //         },
  //       },
  //     },
  //   },
  // });
  // console.log(message);
  // if (message.content[0].type === "text") {
  //   const datasetPath = join(__dirname, "dataset.json");
  //   writeFile(datasetPath, message.content[0].text);
  // }
};

GenerateEvalDataset().catch((err) => {
  console.error(err);
  process.exit(1);
});
