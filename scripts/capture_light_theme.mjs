import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ARTIFACTS_DIR = "/Users/Safi_Sahib/.gemini/antigravity/brain/6ce1f8ed-c1cb-479d-a9a6-550ca3fb69da";
const PORT = 9226;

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
        const { resolve, reject } = callbacks.get(msg.id);
        callbacks.delete(msg.id);
        if (msg.error) reject(msg.error);
        else resolve(msg.result);
      }
    };

    await new Promise((resolve) => (ws.onopen = resolve));

    const send = (method, params = {}) => {
      return new Promise((resolve, reject) => {
        const msgId = id++;
        callbacks.set(msgId, { resolve, reject });
        ws.send(JSON.stringify({ id: msgId, method, params }));
      });
    };

    await send("Page.enable");
    await send("DOM.enable");
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 2,
      mobile: false,
    });

    console.log("Navigating to http://localhost:3000");
    await send("Page.navigate", { url: "http://localhost:3000" });
    await sleep(3000);

    // Screenshot 1: Hero Light Stage
    const snapHero = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(ARTIFACTS_DIR, "light_hero_stage.png"), Buffer.from(snapHero.data, "base64"));
    console.log("Captured light_hero_stage.png");

    // Scroll to Home Widgets section
    await send("Runtime.evaluate", {
      expression: `window.scrollTo({ top: document.body.scrollHeight * 0.75, behavior: 'instant' });`,
    });
    await sleep(1200);

    const snapClinical = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(ARTIFACTS_DIR, "light_clinical_widgets.png"), Buffer.from(snapClinical.data, "base64"));
    console.log("Captured light_clinical_widgets.png");

    // Scroll further down to boutique tiers and reviews
    await send("Runtime.evaluate", {
      expression: `window.scrollTo({ top: document.body.scrollHeight * 0.90, behavior: 'instant' });`,
    });
    await sleep(1200);

    const snapTiers = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(ARTIFACTS_DIR, "light_tiers_reviews.png"), Buffer.from(snapTiers.data, "base64"));
    console.log("Captured light_tiers_reviews.png");

    // Mobile Viewport Capture
    await send("Emulation.setDeviceMetricsOverride", {
      width: 393,
      height: 852,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await send("Runtime.evaluate", {
      expression: `window.scrollTo({ top: 0, behavior: 'instant' });`,
    });
    await sleep(1200);

    const snapMobile = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(ARTIFACTS_DIR, "light_mobile_hero.png"), Buffer.from(snapMobile.data, "base64"));
    console.log("Captured light_mobile_hero.png");

    ws.close();
  } catch (err) {
    console.error("Error capturing screenshots:", err);
  } finally {
    chromeProcess.kill();
  }
}

main();
