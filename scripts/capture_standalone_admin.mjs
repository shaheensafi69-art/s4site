import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ARTIFACTS_DIR = "/Users/Safi_Sahib/.gemini/antigravity/brain/6ce1f8ed-c1cb-479d-a9a6-550ca3fb69da";
const PORT = 9248;

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  console.log("Launching Chrome CDP on port", PORT);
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

  await sleep(2000);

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
        const resolve = callbacks.get(msg.id);
        callbacks.delete(msg.id);
        resolve(msg.result);
      }
    };

    const send = (method, params = {}) => {
      return new Promise((resolve) => {
        const reqId = id++;
        callbacks.set(reqId, resolve);
        ws.send(JSON.stringify({ id: reqId, method, params }));
      });
    };

    await new Promise((res) => (ws.onopen = res));

    // 1. Capture Master Admin Portal (Standalone on http://localhost:3001)
    console.log("Navigating to http://localhost:3001 (Standalone Admin)...");
    await send("Page.navigate", { url: "http://localhost:3001" });
    await sleep(4000);

    // Wait for orders to load or click Sync
    await send("Runtime.evaluate", {
      expression: `
        const syncBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Sync'));
        if (syncBtn) syncBtn.click();
      `,
    });
    await sleep(2500);

    let shot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(ARTIFACTS_DIR, "standalone_admin_dashboard.png"), Buffer.from(shot.data, "base64"));
    console.log("Saved standalone_admin_dashboard.png");

    // 2. Open 1-Click Dispatch Modal
    console.log("Opening 1-Click Dispatch Modal...");
    await send("Runtime.evaluate", {
      expression: `
        const dispatchBtns = Array.from(document.querySelectorAll('button')).filter(b => b.textContent.includes('Dispatch') || b.textContent.includes('Ship') || b.textContent.includes('Resend Note'));
        if (dispatchBtns.length > 0) dispatchBtns[0].click();
      `,
    });
    await sleep(1500);

    shot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(ARTIFACTS_DIR, "standalone_admin_dispatch_modal.png"), Buffer.from(shot.data, "base64"));
    console.log("Saved standalone_admin_dispatch_modal.png");

    // 3. Switch to Pricing Tiers tab
    console.log("Switching to Pricing Tiers tab...");
    await send("Runtime.evaluate", {
      expression: `
        const pricingTab = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Product & Pricing Tiers'));
        if (pricingTab) pricingTab.click();
      `,
    });
    await sleep(1500);

    shot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(ARTIFACTS_DIR, "standalone_admin_pricing.png"), Buffer.from(shot.data, "base64"));
    console.log("Saved standalone_admin_pricing.png");

    // 4. Switch to Shipping tab
    console.log("Switching to Shipping tab...");
    await send("Runtime.evaluate", {
      expression: `
        const shippingTab = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Shipping & Couriers'));
        if (shippingTab) shippingTab.click();
      `,
    });
    await sleep(1500);

    shot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(ARTIFACTS_DIR, "standalone_admin_shipping.png"), Buffer.from(shot.data, "base64"));
    console.log("Saved standalone_admin_shipping.png");

    ws.close();
    chromeProcess.kill();
    console.log("All standalone admin screenshots captured successfully.");
  } catch (err) {
    console.error("Capture error:", err);
    chromeProcess.kill();
  }
}

main();
