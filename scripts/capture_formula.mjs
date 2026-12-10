import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ARTIFACTS_DIR = "/Users/Safi_Sahib/.gemini/antigravity/brain/6ce1f8ed-c1cb-479d-a9a6-550ca3fb69da";
const PORT = 9230;

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  console.log("Launching headless Chrome on port", PORT);
  const chromeProcess = spawn(
    CHROME_PATH,
    [
      `--remote-debugging-port=${PORT}`,
      "--headless=new",
      "--disable-gpu",
      "--no-sandbox",
      "--window-size=1440,900",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  await sleep(1500);

  try {
    const listRes = await fetch(`http://127.0.0.1:${PORT}/json/list`);
    const targets = await listRes.json();
    const pageTarget = targets.find((t) => t.type === "page") || targets[0];
    const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);

    let id = 1;
    const callbacks = new Map();

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id && callbacks.has(msg.id)) {
        const { resolve } = callbacks.get(msg.id);
        callbacks.delete(msg.id);
        resolve(msg.result);
      }
    };

    function send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const reqId = id++;
        callbacks.set(reqId, { resolve, reject });
        ws.send(JSON.stringify({ id: reqId, method, params }));
      });
    }

    await new Promise((resolve) => {
      ws.onopen = resolve;
    });

    await send("Page.enable");
    await send("DOM.enable");
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 2,
      mobile: false,
    });

    console.log("Navigating to http://localhost:3000/formula");
    await send("Page.navigate", { url: "http://localhost:3000/formula" });
    await sleep(2500);

    // 1. Capture Hero & Spotlight cards
    const heroShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(
      path.join(ARTIFACTS_DIR, "formula_desktop_hero.png"),
      Buffer.from(heroShot.data, "base64")
    );
    console.log("Captured formula_desktop_hero.png");

    // 2. Scroll to 6 Bio-Compounds Dossier
    await send("Runtime.evaluate", { expression: "window.scrollTo(0, 1100)" });
    await sleep(800);
    const dossierShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(
      path.join(ARTIFACTS_DIR, "formula_desktop_dossier.png"),
      Buffer.from(dossierShot.data, "base64")
    );
    console.log("Captured formula_desktop_dossier.png");

    // 3. Scroll to Clinical Comparison Matrix & Ritual
    await send("Runtime.evaluate", { expression: "window.scrollTo(0, 2100)" });
    await sleep(800);
    const matrixShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(
      path.join(ARTIFACTS_DIR, "formula_desktop_matrix.png"),
      Buffer.from(matrixShot.data, "base64")
    );
    console.log("Captured formula_desktop_matrix.png");

    // 4. Mobile Viewport
    await send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await send("Runtime.evaluate", { expression: "window.scrollTo(0, 0)" });
    await sleep(800);
    const mobileShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(
      path.join(ARTIFACTS_DIR, "formula_mobile_hero.png"),
      Buffer.from(mobileShot.data, "base64")
    );
    console.log("Captured formula_mobile_hero.png");

    ws.close();
  } finally {
    chromeProcess.kill();
  }
}

main().catch(console.error);
