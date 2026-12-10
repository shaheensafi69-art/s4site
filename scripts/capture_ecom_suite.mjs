import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const ARTIFACTS_DIR = "/Users/Safi_Sahib/.gemini/antigravity/brain/6ce1f8ed-c1cb-479d-a9a6-550ca3fb69da";
const PORT = 9235;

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

    // 1. PRODUCT PAGE (Desktop)
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 2,
      mobile: false,
    });
    console.log("Navigating to http://localhost:3000/product");
    await send("Page.navigate", { url: "http://localhost:3000/product" });
    await sleep(2500);
    const productDesktop = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(
      path.join(ARTIFACTS_DIR, "product_desktop.png"),
      Buffer.from(productDesktop.data, "base64")
    );
    console.log("Captured product_desktop.png");

    // 2. PRODUCT PAGE (Mobile)
    await send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await sleep(600);
    const productMobile = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(
      path.join(ARTIFACTS_DIR, "product_mobile.png"),
      Buffer.from(productMobile.data, "base64")
    );
    console.log("Captured product_mobile.png");

    // Reset Desktop viewport
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 2,
      mobile: false,
    });

    // 3. CART PAGE
    console.log("Navigating to http://localhost:3000/cart");
    await send("Page.navigate", { url: "http://localhost:3000/cart" });
    await sleep(1500);
    const cartDesktop = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(
      path.join(ARTIFACTS_DIR, "cart_desktop.png"),
      Buffer.from(cartDesktop.data, "base64")
    );
    console.log("Captured cart_desktop.png");

    // 4. CHECKOUT PAGE
    console.log("Navigating to http://localhost:3000/checkout");
    await send("Page.navigate", { url: "http://localhost:3000/checkout" });
    await sleep(1500);
    const checkoutDesktop = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(
      path.join(ARTIFACTS_DIR, "checkout_desktop.png"),
      Buffer.from(checkoutDesktop.data, "base64")
    );
    console.log("Captured checkout_desktop.png");

    // 5. ADMIN DASHBOARD
    console.log("Navigating to http://localhost:3000/admin");
    await send("Page.navigate", { url: "http://localhost:3000/admin" });
    await sleep(1800);
    const adminDesktop = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(
      path.join(ARTIFACTS_DIR, "admin_desktop.png"),
      Buffer.from(adminDesktop.data, "base64")
    );
    console.log("Captured admin_desktop.png");

    ws.close();
  } finally {
    chromeProcess.kill();
  }
}

main().catch(console.error);
