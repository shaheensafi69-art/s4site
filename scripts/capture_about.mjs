import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ARTIFACTS_DIR = "/Users/Safi_Sahib/.gemini/antigravity/brain/6ce1f8ed-c1cb-479d-a9a6-550ca3fb69da";
const PORT = 9228;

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

    console.log("Navigating to http://localhost:3000/about");
    await send("Page.navigate", { url: "http://localhost:3000/about" });
    await sleep(2500);

    // Capture Hero
    const heroShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(
      path.join(ARTIFACTS_DIR, "about_desktop_hero.png"),
      Buffer.from(heroShot.data, "base64")
    );
    console.log("Captured about_desktop_hero.png");

    // Scroll to Story
    await send("Runtime.evaluate", { expression: "window.scrollTo(0, 700)" });
    await sleep(800);
    const storyShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(
      path.join(ARTIFACTS_DIR, "about_desktop_story.png"),
      Buffer.from(storyShot.data, "base64")
    );
    console.log("Captured about_desktop_story.png");

    // Scroll to Architecture / Anatomy
    await send("Runtime.evaluate", { expression: "window.scrollTo(0, 1600)" });
    await sleep(800);
    const anatomyShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(
      path.join(ARTIFACTS_DIR, "about_desktop_anatomy.png"),
      Buffer.from(anatomyShot.data, "base64")
    );
    console.log("Captured about_desktop_anatomy.png");

    // Mobile Viewport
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
      path.join(ARTIFACTS_DIR, "about_mobile_hero.png"),
      Buffer.from(mobileShot.data, "base64")
    );
    console.log("Captured about_mobile_hero.png");

    ws.close();
  } finally {
    chromeProcess.kill();
  }
}

main().catch(console.error);
