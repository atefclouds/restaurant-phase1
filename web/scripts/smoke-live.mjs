const base = process.env.SMOKE_BASE_URL || "https://olive-table.atefclouds.workers.dev";

for (const [path, status] of [["/api/health", 200], ["/api/orders", 401], ["/api/bookings", 401]]) {
  let passed = false;
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const response = await fetch(new URL(path, base), { redirect: "manual", signal: AbortSignal.timeout(15000) });
      if (response.status !== status) throw new Error(`${path}: expected ${status}, received ${response.status}`);
      if (path === "/api/health" && (await response.json()).status !== "ok") throw new Error("Invalid health body");
      passed = true;
      console.log(`PASS ${path}: ${status}`);
      break;
    } catch (error) {
      if (attempt === 5) throw error;
      await new Promise(resolve => setTimeout(resolve, 3000));
    }
  }
  if (!passed) throw new Error(`Live check failed: ${path}`);
}
console.log("Anonymous live checks passed. Signed-in flows require separate verification.");
