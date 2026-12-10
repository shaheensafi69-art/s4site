import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ARTIFACTS_DIR = "/Users/Safi_Sahib/.gemini/antigravity/brain/6ce1f8ed-c1cb-479d-a9a6-550ca3fb69da";
const PORT = 9225;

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

    function send(method, params = {}) {
      return new Promise((resolve, reject) => {
        const currentId = id++;
        callbacks.set(currentId, { resolve, reject });
        ws.send(JSON.stringify({ id: currentId, method, params }));
      });
    }

    console.log("Navigating to http://localhost:3000");
    await send("Page.enable");
    await send("Page.navigate", { url: "http://localhost:3000" });
    await sleep(2000); // Wait for preloader

    // Stages to capture
    const stages = [
      { name: "stage_1_opening_center", progress: 0.08 },
      { name: "stage_2_botanical_right", progress: 0.30 },
      { name: "stage_3_brush_left_zoom", progress: 0.50 },
      { name: "stage_4_drop_lower_right", progress: 0.70 },
      { name: "stage_5_grand_finale_center", progress: 0.88 },
    ];

    for (const stage of stages) {
      console.log(`Scrolling to ${stage.name} (${Math.round(stage.progress * 100)}%)...`);

      await send("Runtime.evaluate", {
        expression: `
          (function() {
            const container = document.querySelector(".sticky")?.parentElement;
            const scrollDist = container ? container.offsetHeight - window.innerHeight : 0;
            const targetY = scrollDist * ${stage.progress};
            window.scrollTo(0, targetY);
            window.dispatchEvent(new Event('scroll'));
          })();
        `,
      });

      // Wait 1500ms for RAF smooth physics lerp to glide bottle into position and render
      await sleep(1500);

      const capture = await send("Page.captureScreenshot", {
        format: "png",
      });

      const buffer = Buffer.from(capture.data, "base64");
      const outputPath = path.join(ARTIFACTS_DIR, `${stage.name}.png`);
      fs.writeFileSync(outputPath, buffer);
      console.log(`Saved screenshot to: ${outputPath} (${buffer.length} bytes)`);
    }

    // Now test mobile viewport (390x844 iPhone)
    console.log("Switching to mobile viewport (390x844)...");
    await send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });

    await sleep(500);

    const mobileStages = [
      { name: "mobile_stage_1", progress: 0.08 },
      { name: "mobile_stage_2", progress: 0.30 },
      { name: "mobile_stage_3", progress: 0.50 },
      { name: "mobile_stage_4", progress: 0.70 },
      { name: "mobile_stage_5", progress: 0.88 },
    ];

    for (const stage of mobileStages) {
      await send("Runtime.evaluate", {
        expression: `
          (function() {
            const container = document.querySelector(".sticky")?.parentElement;
            const scrollDist = container ? container.offsetHeight - window.innerHeight : 0;
            const targetY = scrollDist * ${stage.progress};
            window.scrollTo(0, targetY);
            window.dispatchEvent(new Event('scroll'));
          })();
        `,
      });

      await sleep(1500);

      const capture = await send("Page.captureScreenshot", {
        format: "png",
      });

      const buffer = Buffer.from(capture.data, "base64");
      const outputPath = path.join(ARTIFACTS_DIR, `${stage.name}.png`);
      fs.writeFileSync(outputPath, buffer);
      console.log(`Saved mobile screenshot to: ${outputPath} (${buffer.length} bytes)`);
    }

    ws.close();
  } catch (err) {
    console.error("Error capturing stages:", err);
  } finally {
    chromeProcess.kill();
  }
}

main();
