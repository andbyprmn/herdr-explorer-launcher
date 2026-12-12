// Render the illustration frames with headless Chrome and assemble GIFs.
// Setup: npm install gifenc pngjs (in this folder). Set CHROME to the browser path if needed.
// Usage: node make.js <out-dir> [windows|cmd|linux|macos|terminal|preview ...]
// The GIFs and overview.png go to <out-dir>.
const { execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const { PNG } = require("pngjs");

const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const W = 760;
const H = 428;
const here = __dirname.replace(/\\/g, "/");
const outDir = process.argv[2];
const only = process.argv.slice(3);

function typing(base, word, each, extra) {
  const frames = [];
  for (let i = 1; i <= word.length; i++) {
    frames.push(Object.assign({}, base, { typed: word.slice(0, i), delay: each }));
  }
  frames[frames.length - 1].delay = extra;
  return frames;
}

function ending(os) {
  return [
    { os, scene: "herdr", newTab: false, cap: "Herdr comes forward", delay: 700 },
    { os, scene: "herdr", newTab: true, cap: "A new tab opens in that folder", delay: 2800 },
  ];
}

const SHOWS = {
  windows: [
    { os: "windows", scene: "fm", ptr: [330, 150], cap: "Open a folder in File Explorer", delay: 1100 },
    { os: "windows", scene: "fm", typed: "", ptr: [330, 76], cap: "Click the address bar", delay: 800 },
    ...typing({ os: "windows", scene: "fm", cap: "Type herdr and press Enter" }, "herdr", 150, 900),
    { os: "windows", scene: "fm", typed: "herdr", flash: true, cap: "Type herdr and press Enter", delay: 350 },
    ...ending("windows"),
  ],
  cmd: [
    { os: "cmd", scene: "term", typed: "", cap: "Already in a Command Prompt in your project folder", delay: 1300 },
    ...typing({ os: "cmd", scene: "term", cap: "Type start herdr and press Enter" }, "start herdr", 120, 900),
    ...ending("cmd"),
  ],
  linux: [
    { os: "linux", scene: "fm", ptr: [420, 176], cap: "Open a folder in Files or Dolphin", delay: 1100 },
    { os: "linux", scene: "fm", menu: 1, mx: 426, my: 182, ptr: [420, 176], cap: "Right-click", delay: 900 },
    { os: "linux", scene: "fm", menu: 2, mx: 426, my: 182, ptr: [500, 280], cap: "Files: Scripts, then Open in Herdr", delay: 900 },
    { os: "linux", scene: "fm", menu: 2, mx: 426, my: 182, hot: "open", ptr: [692, 286], cap: "Files: Scripts, then Open in Herdr", delay: 900 },
    { os: "linux", scene: "fm", menu: 2, mx: 426, my: 182, hot: "open", down: true, ptr: [692, 286], cap: "Dolphin shows Open in Herdr directly", delay: 1300 },
    ...ending("linux"),
  ],
  macos: [
    { os: "macos", scene: "fm", ptr: [420, 200], cap: "Open a folder in Finder", delay: 1100 },
    { os: "macos", scene: "fm", hot: "btn", ptr: [704, 76], cap: "Click Open in Herdr in the toolbar", delay: 1100 },
    { os: "macos", scene: "fm", hot: "btn", down: true, ptr: [704, 76], cap: "Click Open in Herdr in the toolbar", delay: 350 },
    ...ending("macos"),
  ],
  terminal: [
    { os: "terminal", scene: "term", typed: "", cap: "In a terminal, from any folder", delay: 1100 },
    ...typing({ os: "terminal", scene: "term", cap: "Run herdr-open" }, "herdr-open", 120, 900),
    ...ending("terminal"),
  ],
};

function shoot(state, file) {
  const url = "file:///" + here + "/anim.html#" + encodeURIComponent(JSON.stringify(state));
  execFileSync(CHROME, [
    "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars",
    "--force-device-scale-factor=1", "--window-size=1300,800",
    "--user-data-dir=" + here + "/chrome-profile",
    "--screenshot=" + file, url,
  ], { stdio: "ignore", timeout: 90000 });
}

function crop(file, w, h) {
  const W = w || 760;
  const H = h || 428;
  const png = PNG.sync.read(fs.readFileSync(file));
  if (png.width < W || png.height < H) throw new Error("screenshot too small: " + png.width + "x" + png.height);
  const out = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) {
    const start = y * png.width * 4;
    out.set(png.data.subarray(start, start + W * 4), y * W * 4);
  }
  const small = new PNG({ width: W, height: H });
  Buffer.from(out.buffer).copy(small.data);
  fs.writeFileSync(file, PNG.sync.write(small));
  return out;
}

async function main() {
  const gifenc = await import("gifenc");
  const api = gifenc.GIFEncoder ? gifenc : gifenc.default;
  fs.mkdirSync(outDir, { recursive: true });
  const frameDir = here + "/frames";
  fs.mkdirSync(frameDir, { recursive: true });

  for (const name of Object.keys(SHOWS)) {
    if (only.length && !only.includes(name)) continue;
    const frames = SHOWS[name];
    const gif = api.GIFEncoder();
    frames.forEach((state, i) => {
      const file = frameDir + "/" + name + "-" + String(i).padStart(2, "0") + ".png";
      const copy = Object.assign({}, state);
      delete copy.delay;
      shoot(copy, file);
      const rgba = crop(file);
      const palette = api.quantize(rgba, 256);
      const index = api.applyPalette(rgba, palette);
      gif.writeFrame(index, W, H, { palette, delay: state.delay, repeat: 0 });
    });
    gif.finish();
    const target = path.join(outDir, name + ".gif");
    fs.writeFileSync(target, Buffer.from(gif.bytes()));
    console.log(name + ".gif  " + frames.length + " frames  " + fs.statSync(target).size + " bytes");
  }

  if (!only.length || only.includes("preview")) {
    const target = path.join(outDir, "overview.png");
    shoot({ os: "windows", scene: "preview", cap: "Type herdr in the address bar. Herdr opens a new tab in that folder." }, target);
    crop(target, 1200, 675);
    console.log("overview.png  " + fs.statSync(target).size + " bytes");
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
