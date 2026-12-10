import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ARTIFACTS_DIR = "/Users/Safi_Sahib/.gemini/antigravity/brain/6ce1f8ed-c1cb-479d-a9a6-550ca3fb69da";
const PORT = 9240;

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
        const msgId = id++;
        callbacks.set(msgId, resolve);
        ws.send(JSON.stringify({ id: msgId, method, params }));
      });
    };

    await new Promise((res) => (ws.onopen = res));

    await send("Page.enable");
    await send("DOM.enable");
    await send("Network.enable");

    // 1. Capture Admin Orders Dashboard
    console.log("Navigating to /admin...");
    await send("Page.navigate", { url: "http://localhost:3000/admin" });
    await sleep(3000);

    let shot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(ARTIFACTS_DIR, "admin_master_dashboard.png"), Buffer.from(shot.data, "base64"));
    console.log("Saved admin_master_dashboard.png");

    // 2. Open Dispatch Modal by clicking the button inside tbody
    await send("Runtime.evaluate", {
      expression: `
        const tbodyBtn = document.querySelector('tbody button');
        if (tbodyBtn) tbodyBtn.click();
      `,
    });
    await sleep(1000);

    shot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(ARTIFACTS_DIR, "admin_dispatch_modal.png"), Buffer.from(shot.data, "base64"));
    console.log("Saved admin_dispatch_modal.png");

    // Close modal if open
    await send("Runtime.evaluate", {
      expression: `
        const closeBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Cancel') || b.textContent.includes('✕'));
        if (closeBtn) closeBtn.click();
      `,
    });
    await sleep(500);

    // Switch to Pricing Tab
    await send("Runtime.evaluate", {
      expression: `
        const pricingTab = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Pricing Tiers'));
        if (pricingTab) pricingTab.click();
      `,
    });
    await sleep(800);

    shot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(ARTIFACTS_DIR, "admin_pricing_tiers.png"), Buffer.from(shot.data, "base64"));
    console.log("Saved admin_pricing_tiers.png");

    // Switch to Shipping Tab
    await send("Runtime.evaluate", {
      expression: `
        const shippingTab = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Shipping & Couriers'));
        if (shippingTab) shippingTab.click();
      `,
    });
    await sleep(800);

    shot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(ARTIFACTS_DIR, "admin_shipping_rules.png"), Buffer.from(shot.data, "base64"));
    console.log("Saved admin_shipping_rules.png");

    // 3. Capture Customer Order Tracking Page (/track?id=RM789234112GB)
    console.log("Navigating to /track?id=RM789234112GB...");
    await send("Page.navigate", { url: "http://localhost:3000/track?id=RM789234112GB" });
    await sleep(3000);

    shot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(path.join(ARTIFACTS_DIR, "track_customer_portal.png"), Buffer.from(shot.data, "base64"));
    console.log("Saved track_customer_portal.png");

    ws.close();
    chromeProcess.kill();
    console.log("All screenshots captured successfully.");
  } catch (err) {
    console.error("Capture error:", err);
    chromeProcess.kill();
  }
}

main();
