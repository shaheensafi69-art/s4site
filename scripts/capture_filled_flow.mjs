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

    // 1. Navigate to Product Page and click "Add to Bag"
    console.log("Navigating to http://localhost:3000/product");
    await send("Page.navigate", { url: "http://localhost:3000/product" });
    await sleep(2500);

    // Click Add to Bag
    await send("Runtime.evaluate", {
      expression: `(() => {
        const btns = Array.from(document.querySelectorAll('button'));
        const addBtn = btns.find(b => b.textContent.includes('Add to Bag'));
        if (addBtn) addBtn.click();
      })()`,
    });
    await sleep(600);

    // 2. Navigate to Cart Page
    console.log("Navigating to http://localhost:3000/cart");
    await send("Page.navigate", { url: "http://localhost:3000/cart" });
    await sleep(1500);

    const cartFilledShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(
      path.join(ARTIFACTS_DIR, "cart_filled_desktop.png"),
      Buffer.from(cartFilledShot.data, "base64")
    );
    console.log("Captured cart_filled_desktop.png");

    // 3. Navigate to Checkout Page
    console.log("Navigating to http://localhost:3000/checkout");
    await send("Page.navigate", { url: "http://localhost:3000/checkout" });
    await sleep(1500);

    // Pre-populate sample fields for visual showcase
    await send("Runtime.evaluate", {
      expression: `(() => {
        const setVal = (name, val) => {
          const el = document.querySelector('[name="' + name + '"]');
          if (el) {
            el.value = val;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
          }
        };
        setVal('firstName', 'Eleanor');
        setVal('lastName', 'Vance');
        setVal('email', 'eleanor.vance@kensington-dermatology.co.uk');
        setVal('phone', '7477 218671');
        setVal('addressLine1', 'Flat 4, 18 Kensington High Street');
        setVal('city', 'London');
        setVal('postcode', 'W8 5SA');
      })()`,
    });
    await sleep(500);

    const checkoutFilledShot = await send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(
      path.join(ARTIFACTS_DIR, "checkout_filled_desktop.png"),
      Buffer.from(checkoutFilledShot.data, "base64")
    );
    console.log("Captured checkout_filled_desktop.png");

    ws.close();
  } finally {
    chromeProcess.kill();
  }
}

main().catch(console.error);
