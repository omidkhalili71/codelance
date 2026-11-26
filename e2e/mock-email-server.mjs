// Stands in for the email API during e2e runs so a submission can be verified
// end to end without sending anything real. Started by playwright.config.ts.
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const port = Number(process.env.E2E_MAIL_PORT ?? "") || 9880;
const log = join(dirname(fileURLToPath(import.meta.url)), "..", "test-results", "mock-mail.jsonl");

mkdirSync(dirname(log), { recursive: true });
writeFileSync(log, "");

createServer(async (request, response) => {
  if (request.method === "GET" && request.url === "/health") {
    response.writeHead(200, { "content-type": "text/plain" }).end("ok");
    return;
  }

  if (request.method !== "POST" || request.url !== "/emails") {
    response.writeHead(404).end();
    return;
  }

  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);

  const payload = JSON.parse(Buffer.concat(chunks).toString());
  const accepted = typeof request.headers.authorization === "string";

  if (!accepted) {
    response
      .writeHead(401, { "content-type": "application/json" })
      .end(JSON.stringify({ message: "missing api key" }));
    return;
  }

  appendFileSync(log, `${JSON.stringify({ ...payload, receivedAt: Date.now() })}\n`);
  response.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ id: "mock" }));
}).listen(port, "127.0.0.1", () => {
  console.log(`mock email server on http://127.0.0.1:${port}`);
});
