// Bid one above cost plus half the ceiling room, rounded down; pass if infeasible.
const fs = require('node:fs');
const path = require('node:path');

function parseInteger(token, min, max) {
  if (!/^(0|[1-9][0-9]*)$/.test(token)) {
    throw new Error('Expected a plain nonnegative integer');
  }
  const value = Number(token);
  if (!Number.isSafeInteger(value) || value < min || value > max) {
    throw new Error('Integer outside the input bounds');
  }
  return value;
}

function chooseBid(size, ceiling, capacity) {
  const cost = 3 * size;
  // Use this moment's arena capacity, never a running capacity estimate.
  if (ceiling <= cost || size > capacity) return 'pass';
  // Positive room guarantees the rounded bid is above cost and within ceiling.
  return String(cost + 1 + Math.floor((ceiling - cost) / 2));
}

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const files = fs.readdirSync(inputDir).filter((name) => name.endsWith('.in'));
if (files.length !== 1) throw new Error('Expected exactly one .in file');

const inputName = files[0];
const lines = fs.readFileSync(path.join(inputDir, inputName), 'utf8').split(/\r?\n/);
if (lines[lines.length - 1] === '') lines.pop();
const count = parseInteger(lines[0], 1, 6000);
if (lines.length !== count + 1) throw new Error('Moment count does not match N');

const bounds = [[1, 30], [1, 5], [8, 28], [0, 24], [1, 2]];
const answers = [];
for (let i = 1; i <= count; i += 1) {
  const tokens = lines[i].split(' ');
  if (tokens.length !== 5) throw new Error('Expected five fields per moment');
  const values = tokens.map((token, index) =>
    parseInteger(token, bounds[index][0], bounds[index][1]));
  const [, size, ceiling, capacity] = values;
  answers.push(chooseBid(size, ceiling, capacity));
}

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(path.join(outputDir, inputName.slice(0, -3) + '.out'),
  answers.join('\n') + '\n', 'utf8');
