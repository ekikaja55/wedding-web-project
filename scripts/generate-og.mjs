import { chromium } from "playwright";
import { readFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { COUPLE, EVENT } from "../src/lib/constants.ts";

const CONFIG = {
  groomNickname: COUPLE.groom.nickname,
  brideNickname: COUPLE.bride.nickname,
  groomFull: COUPLE.groom.fullName,
  brideFull: COUPLE.bride.fullName,
  date: EVENT.displayDate,
  city: EVENT.venue.city,
  label: "Pernikahan",
  // Kosongkan '' untuk latar polos
  artPath: "static/asset_overlay_3.webp",
  out: "static/og-image.jpg",
};

const font = (pkg, weight, style) => {
  const dir = resolve(`node_modules/@fontsource/${pkg}/files`);
  if (!existsSync(dir))
    throw new Error(`Jalankan: npm i -D @fontsource/${pkg}`);
  const match = readdirSync(dir).find(
    (f) =>
      f.includes("-latin-") &&
      !f.includes("latin-ext") &&
      f.endsWith(`-${weight}-${style}.woff2`),
  );
  if (!match)
    throw new Error(`Font ${pkg} ${weight} ${style} tidak ditemukan di ${dir}`);
  return readFileSync(resolve(dir, match)).toString("base64");
};

const fonts = `
@font-face{font-family:'CG';font-style:italic;font-weight:300;src:url(data:font/woff2;base64,${font("cormorant-garamond", 300, "italic")}) format('woff2');}
@font-face{font-family:'CG';font-style:italic;font-weight:400;src:url(data:font/woff2;base64,${font("cormorant-garamond", 400, "italic")}) format('woff2');}
@font-face{font-family:'CZ';font-weight:400;src:url(data:font/woff2;base64,${font("cinzel", 400, "normal")}) format('woff2');}
`;

let art = "";
if (CONFIG.artPath && existsSync(resolve(CONFIG.artPath))) {
  const ext = CONFIG.artPath.split(".").pop();
  art = `data:image/${ext};base64,${readFileSync(resolve(CONFIG.artPath)).toString("base64")}`;
}

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
${fonts}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#f4ece2;color:#241610;overflow:hidden;position:relative}
.art{position:absolute;inset:0;background:url(${art}) center/cover;mix-blend-mode:multiply;opacity:.38}
.halo{position:absolute;inset:0;background:radial-gradient(circle at 50% 48%,rgba(250,246,240,.78) 0%,rgba(244,236,226,.5) 60%,rgba(230,206,188,.35) 100%)}
.f1{position:absolute;inset:26px;border:1px solid rgba(142,65,46,.32)}
.f2{position:absolute;inset:40px;border:1px solid rgba(142,65,46,.16)}
.dot{position:absolute;left:50%;width:9px;height:9px;background:#8e412e;transform:translate(-50%,-50%) rotate(45deg)}
.stage{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.label{font-family:'CZ';font-size:19px;letter-spacing:.55em;color:#8e412e;text-transform:uppercase;padding-left:.55em}
.name{font-family:'CG';font-style:italic;font-weight:300;font-size:128px;line-height:.95;color:#241610}
.amp-row{display:flex;align-items:center;gap:28px;margin:2px 0;color:#8e412e}
.amp-row i{display:block;width:110px;height:1px;background:rgba(186,111,77,.75)}
.amp{font-family:'CG';font-style:italic;font-weight:400;font-size:52px;line-height:1}
.full{font-family:'CZ';font-size:15px;letter-spacing:.24em;color:#5c3d31;text-transform:uppercase;margin-top:22px;white-space:nowrap}
.full b{color:#ba6f4d;font-weight:400;margin:0 12px}
.meta{font-family:'CG';font-style:italic;font-weight:400;font-size:27px;color:#5c3d31;margin-top:14px}
</style></head><body>
${art ? '<div class="art"></div>' : ""}<div class="halo"></div>
<div class="f1"></div><div class="f2"></div>
<span class="dot" style="top:26px"></span><span class="dot" style="top:604px"></span>
<div class="stage">
  <div class="label">${CONFIG.label}</div>
  <div class="name" style="margin-top:26px">${CONFIG.groomNickname}</div>
  <div class="amp-row"><i></i><span class="amp">&amp;</span><i></i></div>
  <div class="name">${CONFIG.brideNickname}</div>
  <div class="full">${CONFIG.groomFull}<b>·</b>${CONFIG.brideFull}</div>
  <div class="meta">${CONFIG.date}<span style="color:#ba6f4d;margin:0 10px">·</span>${CONFIG.city}</div>
</div>
</body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
});
await page.setContent(html, { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);

mkdirSync(dirname(resolve(CONFIG.out)), { recursive: true });
await page.screenshot({ path: resolve(CONFIG.out), type: "jpeg", quality: 90 });
await browser.close();
console.log(`OG image dibuat: ${CONFIG.out}`);
