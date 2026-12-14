// Boost X entry runner: check POSTS.json, then copy it for the grader.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

// Directories come from the environment, with local defaults for manual runs.
const botDir = process.env.MAKEFUN_BOT_DIR || '.';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || 'out';

// A valid post address looks like https://x.com/<handle>/status/<digits>.
const POST_PATTERN = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

// Read the raw file first so the copy we hand over is byte-for-byte the same.
const sourcePath = join(botDir, 'POSTS.json');
const raw = readFileSync(sourcePath, 'utf8');

let data: unknown;
try {
  data = JSON.parse(raw);
} catch {
  throw new Error('POSTS.json is not valid JSON');
}

const posts = (data as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  throw new Error('POSTS.json must contain a "posts" array');
}
if (posts.length < 1 || posts.length > 4) {
  throw new Error(`expected 1-4 posts, found ${posts.length}`);
}
for (const post of posts) {
  if (typeof post !== 'string' || !POST_PATTERN.test(post)) {
    throw new Error(`invalid post URL: ${String(post)}`);
  }
}
if (new Set(posts).size !== posts.length) {
  throw new Error('POSTS.json contains duplicate post URLs');
}

// Everything checks out: make sure the output directory exists, then copy.
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), raw);

console.log(`boost-x entry: copied POSTS.json with ${posts.length} post(s)`);
