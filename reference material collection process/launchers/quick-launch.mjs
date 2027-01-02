import { execFileSync } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";
import { api } from "../01-run-world/client.mjs";

export function checkClosed() {
  const list = execFileSync("tasklist.exe", ["/FO", "CSV", "/NH"], {
    encoding: "utf8",
  });
  if (/^"pcsx-redux\.(exe|main)"/im.test(list)) {
    throw Error(
      "Redux is already open. Close it yourself before Quick Launch. No state loaded.",
    );
  }
}

async function ensurePaused(request, sleep) {
  for (let attempt = 0; attempt < 5; attempt++) {
    await request("execution-flow?function=pause", "");
    if ((await request("execution-flow")).running === false) return;
    await sleep(100);
  }
  throw Error("Redux did not confirm pause. Check the emulator window.");
}

export async function restoreSlotOne(request = api, sleep = wait) {
  console.log("Waiting for Redux and the current disc’s slot 1...");
  const deadline = Date.now() + 90000;
  let last = "Slot 1 unavailable";
  while (Date.now() < deadline) {
    let ready = false;
    try {
      const probe = await request("lua/probe");
      const usage = await request("state/usage");
      ready = probe.tick > 0 && usage.slots?.[1] === true;
      last = "Waiting for the first VSync and slot 1";
    } catch (error) {
      last = error.cause?.code || error.message;
    }
    if (ready) {
      // Start the one-second interval from a known state.
      await ensurePaused(request, sleep);
      // Never retry a load after an ambiguous response.
      const result = await request("state/load?slot=1");
      if (!/load successful/i.test(result))
        throw Error("Load not confirmed: " + result);
      try {
        await request("execution-flow?function=resume", "");
        await sleep(1000);
      } finally {
        await ensurePaused(request, sleep);
      }
      console.log("Slot 1 restored, ran for one second and paused.");
      return;
    }
    await sleep(750);
  }
  throw Error(last + ". Quick Launch timed out. Redux has been left open.");
}
