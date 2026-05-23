import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const html = readFileSync(join(root, "index.html"), "utf8");
const referencedAssets = [...html.matchAll(/assets\/([^"')\s]+)/g)].map((match) => match[1]);

const requiredHdAssets = [
  "qixuan-light-contour-cover-hd.jpg",
  "helmet-cover-premium-hd.jpg",
  "profile-21-hd.jpg",
  "profile-25-hd.jpg"
];

const requiredVendorAssets = [
  "three.global.js"
];

const checks = [
  ["Reference-style light load gate", /class="transition-w"[\s\S]*Personal CV[\s\S]*Qixuan Huang/.test(html)],
  ["Full-screen GL/canvas contour layer", /class="gl-wrap"[\s\S]*class="gl-canvas"[\s\S]*id="inkCanvas"/.test(html) && /drawContourField/.test(html)],
  ["Cursor ink interaction", /class="cursor"[\s\S]*class="cursor-dot"[\s\S]*ink-drop/.test(html)],
  ["Tap to lock interaction", /id="lockHero"[\s\S]*tap to lock/.test(html) && /id="unlockHero"[\s\S]*Back to scroll/.test(html)],
  ["Lando-like navigation labels", /Home[\s\S]*On Track[\s\S]*Off Track[\s\S]*Garage[\s\S]*Materials/.test(html)],
  ["Large name-led hero", /<h1>[\s\S]*Qixuan[\s\S]*Huang/.test(html)],
  ["Three.js studio hero", /id="studioCanvas"/.test(html) && /assets\/vendor\/three\.global\.js/.test(html) && /new THREE\.PerspectiveCamera/.test(html)],
  ["Scroll-driven rotating identity card", /identityCard\.rotation\.y/.test(html) && /updateStudioProgress/.test(html) && /studioProgress/.test(html)],
  ["Independent wireframe helmet layer", /id="helmetCanvas"/.test(html) && /drawHelmet/.test(html) && /helmetMouse/.test(html)],
  ["On/Off Track split panels", /id="on-track"[\s\S]*id="off-track"/.test(html)],
  ["Track panels avoid cropped racing backgrounds", /track-panel--study/.test(html) && /track-panel--ops/.test(html) && /trackPanels\.forEach/.test(html) && !/id="on-track"[^>]*--panel-img|motorsport-hero-hd\.jpg/.test(html)],
  ["Horizontal scroll story", /class="horizontal-scroll[\s\S]*horizontal-pin-sticky[\s\S]*horizontal-track/.test(html)],
  ["Second page aurora canvas", /id="identity-flow"[\s\S]*id="qqAuroraCanvas"/.test(html) && /drawAurora/.test(html)],
  ["Second page mouse interaction", /--qq-mx/.test(html) && /qqSection\.addEventListener\("pointermove"/.test(html)],
  ["Helmet Hall adaptation", /id="garage"[\s\S]*Helmet[\s\S]*Hall/.test(html)],
  ["Black-red palette", /--bg:\s*#080303/.test(html) && /--red:\s*#ff1d2d/.test(html)],
  ["HD folder assets exist", requiredHdAssets.every((asset) => existsSync(join(root, "assets", "hd", asset)))],
  ["Local Three.js vendor asset exists", requiredVendorAssets.every((asset) => existsSync(join(root, "assets", "vendor", asset)))],
  ["New photo-based light contour cover is used", html.includes("assets/hd/qixuan-light-contour-cover-hd.jpg")],
  ["Page references only existing local assets", referencedAssets.every((asset) => /^(hd|vendor)\//.test(asset) && existsSync(join(root, "assets", asset)))],
  ["No external Lando assets copied", !/cdn\.prod\.website-files\.com|landonorris\.com\/.*\.(webp|svg|png|jpg)/i.test(html)]
];

const passed = checks.filter(([, ok]) => ok).length;
const score = Math.round((passed / checks.length) * 100);

for (const [name, ok] of checks) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`);
}

console.log(`\nMotion similarity readiness score: ${score}% (${passed}/${checks.length})`);

if (score < 92) {
  process.exitCode = 1;
}
