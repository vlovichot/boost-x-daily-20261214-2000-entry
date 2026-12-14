// Entry for the boost-x-daily-20261214-2000 bounty.
// The scored artifact is POSTS.json: three public quote posts on X,
// each answering a different top-level post from @makefunai.
// This program validates that list and copies it to the output
// directory the grader provides, byte for byte, then exits quietly.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const sourcePath = join(botDir, "POSTS.json");
const raw = readFileSync(sourcePath, "utf8");
const parsed: unknown = JSON.parse(raw);

if (typeof parsed !== "object" || parsed === null || !("posts" in parsed)) {
  throw new Error("POSTS.json must be an object with a posts list");
}

const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length === 0 || posts.length > 4) {
  throw new Error("posts must hold between one and four addresses");
}

const seen = new Set<string>();
let account = "";
for (const post of posts) {
  if (typeof post !== "string") {
    throw new Error("every post address must be a string");
  }
  const match = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d+)$/.exec(post);
  if (!match) {
    throw new Error(`not an X post address: ${post}`);
  }
  if (seen.has(post)) {
    throw new Error(`duplicate post address: ${post}`);
  }
  seen.add(post);
  // Every entry post must come from the same public account.
  if (account === "") {
    account = match[1];
  } else if (match[1] !== account) {
    throw new Error(`posts must share one account, saw ${account} and ${match[1]}`);
  }
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(sourcePath, join(outputDir, "POSTS.json"));
