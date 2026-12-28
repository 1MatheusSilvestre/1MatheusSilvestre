import { writeFileSync } from "node:fs";

const USER = "1MatheusSilvestre";
const NAME = "Matheus Silvestre";
const ROLE = "Analista de Sistemas · Zanlorenzi Bebidas";
const STACK = ["TypeScript", "JavaScript", "React", "Node.js", "Claude Code", "MCP"];
const offline = process.argv.includes("--offline");

async function get(url) {
  const headers = { "User-Agent": USER, Accept: "application/vnd.github+json" };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

async function load() {
  if (offline) return { repos: "–", stars: "–", commits: "–", avatar: null };
  const api = "https://api.github.com";
  const user = await get(`${api}/users/${USER}`);
  let stars = 0;
  for (let page = 1; ; page++) {
    const list = await get(`${api}/users/${USER}/repos?per_page=100&page=${page}`);
    stars += list.reduce((sum, r) => sum + r.stargazers_count, 0);
    if (list.length < 100) break;
  }
  const commits = (await get(`${api}/search/commits?q=author:${USER}&per_page=1`)).total_count;
  const img = await fetch(`${user.avatar_url}&s=192`);
  const avatar = `data:${img.headers.get("content-type")};base64,${Buffer.from(await img.arrayBuffer()).toString("base64")}`;
  return { repos: user.public_repos, stars, commits, avatar };
}

const { repos, stars, commits, avatar } = await load();

const box = (y, h) => `<rect x="0.5" y="${y}" width="799" height="${h}" rx="12" fill="#0d1117" stroke="#30363d"/>`;
const text = (x, y, size, fill, value, extra = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${value}</text>`;

const photo = avatar
  ? `<clipPath id="c"><circle cx="80" cy="70" r="40"/></clipPath><image href="${avatar}" x="40" y="30" width="80" height="80" clip-path="url(#c)"/>`
  : `<circle cx="80" cy="70" r="40" fill="#161b22"/>${text(80, 79, 26, "#8b949e", "MS", 'text-anchor="middle"')}`;

const stats = [[repos, "REPOS"], [stars, "STARS"], [commits, "COMMITS"]]
  .map(([value, label], i) => {
    const x = 133 + i * 267;
    return text(x, 204, 28, "#f0f6fc", value, 'text-anchor="middle" font-weight="700"') +
      text(x, 228, 11, "#8b949e", label, 'text-anchor="middle" letter-spacing="2"');
  }).join("");

let x = 40;
const tags = STACK.map((tag) => {
  const w = Math.round(tag.length * 7.8) + 24;
  const chip = `<rect x="${x}" y="300" width="${w}" height="26" rx="6" fill="#161b22" stroke="#30363d"/>` +
    text(x + w / 2, 317, 12, "#c9d1d9", tag, 'text-anchor="middle" font-family="ui-monospace,Menlo,Consolas,monospace"');
  x += w + 10;
  return chip;
}).join("");

writeFileSync("card.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="348" viewBox="0 0 800 348" font-family="-apple-system,Segoe UI,Helvetica,Arial,sans-serif" role="img" aria-label="${NAME}, ${ROLE}">
${box(0.5, 139)}${photo}
${text(148, 68, 28, "#f0f6fc", NAME, 'font-weight="700"')}
${text(148, 96, 14, "#8b949e", ROLE)}
${box(156.5, 95)}${stats}
${box(268.5, 79)}
${text(40, 291, 11, "#4493f8", "TECH STACK", 'letter-spacing="2"')}
${tags}
</svg>
`);
