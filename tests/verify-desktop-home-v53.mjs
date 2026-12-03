import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const root = readFileSync('src/index.css', 'utf8');
const app = readFileSync('src/App.css', 'utf8');
assert.match(root, /@media \(min-width: 901px\)[\s\S]*#root\s*\{\s*max-width:\s*none/);
assert.match(app, /\.app:has\(> \.hero\)\s*\{\s*height:\s*100dvh/);
assert.match(app, /max-height: 639px/);
console.log('Desktop home layout CSS checks passed');
