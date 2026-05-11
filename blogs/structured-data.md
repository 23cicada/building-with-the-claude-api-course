## Structured outputs

How it works

1. Define your JSON schema

   Create a JSON schema that describes the structure you want Claude to follow.

2. Add the output_config.format parameter

   Include the `output_config.format` parameter in your API request with `type: "json_schema"` and your schema definition.

3. Parse the response

   Claude's response is valid JSON matching your schema, returned in `response.content[0].text`.

```js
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

for (const block of response.content) {
  if (block.type === "text") {
    console.log(block.text);
  }
}
```

Output

```json
{
  "name": "John Smith",
  "email": "john@example.com",
  "plan_interest": "Enterprise",
  "demo_requested": true
}
```

## **Prefilling is not supported on Claude Mythos Preview, Claude Opus 4.7, Claude Opus 4.6, and Claude Sonnet 4.6. Use structured outputs or system prompt instructions instead.** <br> Assistant Message Prefilling + Stop Sequences

You can combine assistant message prefilling with stop sequences to get exactly the content you want. Here's how it works:

````javascript
messages: [
  {
    role: "user",
    content: "Generate a very short event bridge rule as json",
  },
  { role: "assistant", content: "```json" }
];

await client.messages.stream({
  ...,
  messages,
  stop_sequences: ["```"],
})
````

This technique works by:

1. The user message tells Claude what to generate
2. The prefilled assistant message makes Claude think it already started a markdown code block
3. Claude continues by writing just the JSON content
4. When Claude tries to close the code block with ```, the stop sequence immediately ends generation

![](./images/structured_Data_15.1748623326804.png)

The result is clean JSON with no extra formatting:

```json
{
  "Name": "MyEventRule",
  "EventBusName": "default",
  "EventPattern": {
    "source": ["aws.ec2"],
    "detail-type": ["EC2 Instance State-change Notification"],
    "detail": {
      "state": ["running"]
    }
  },
  "State": "ENABLED",
  "Targets": [
    {
      "Arn": "arn:aws:lambda:us-east-1:123456789012:function:MyFunction",
      "Id": "1"
    }
  ]
}
```
