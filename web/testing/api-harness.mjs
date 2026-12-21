import { readFile, readdir } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { SourceTextModule, SyntheticModule, createContext } from "node:vm";
import * as orderRules from "../src/lib/orders.mjs";
import * as bookingRules from "../src/lib/bookings.mjs";
import * as retryRules from "../src/lib/order-retry.mjs";

// Execute actual route code and SQL, replacing only framework/session/D1 transport.
// This never connects to Clerk, the network, or a production database.
export async function apiHarness(t) {
  const sql = new DatabaseSync(":memory:");
  t.after(() => sql.close());
  sql.exec("PRAGMA foreign_keys=ON");
  const migrations = new URL("../migrations/", import.meta.url);
  for (const file of (await readdir(migrations)).filter(f => f.endsWith(".sql")).sort()) {
    sql.exec(await readFile(new URL(file, migrations), "utf8"));
  }
  const state = { userId: "user-a", failItems: false, failDB: false, errors: [] };
  const db = {
    prepare(query) {
      let values = [];
      const execute = () => {
        if (state.failDB || (state.failItems && /INSERT INTO order_items/.test(query))) {
          throw new Error("simulated database failure: private detail");
        }
        return sql.prepare(query);
      };
      return {
        bind(...args) { values = args; return this; },
        async first() { return execute().get(...values) || null; },
        async all() { return { results: execute().all(...values) }; },
        execute() { return { meta: { changes: Number(execute().run(...values).changes) } }; },
        async run() { return this.execute(); },
      };
    },
    async batch(statements) {
      sql.exec("BEGIN");
      try {
        const result = statements.map(statement => statement.execute());
        sql.exec("COMMIT");
        return result;
      } catch (error) { sql.exec("ROLLBACK"); throw error; }
    },
  };
  const context = createContext({ crypto, Date, Response, Request,
    console: { error: (...args) => state.errors.push(args[0]) } });
  function mock(values) {
    return new SyntheticModule(Object.keys(values), function () {
      for (const [key, value] of Object.entries(values)) this.setExport(key, value);
    }, { context });
  }
  async function route(path) {
    const routeModule = new SourceTextModule(await readFile(new URL(path, import.meta.url), "utf8"), { context });
    await routeModule.link(name => {
      if (name === "@clerk/nextjs/server") return mock({ auth: async () => ({ userId: state.userId }) });
      if (name === "next/server") return mock({ NextResponse: { json: Response.json } });
      if (name === "@/lib/db") return mock({ getDB: async () => db });
      if (name === "@/lib/orders.mjs") return mock(orderRules);
      if (name === "@/lib/bookings.mjs") return mock(bookingRules);
      if (name === "@/lib/order-retry.mjs") return mock(retryRules);
      throw new Error("Unexpected route dependency: " + name);
    });
    await routeModule.evaluate();
    return routeModule.namespace;
  }
  return { state, sql, db,
    orders: await route("../src/app/api/orders/route.js"),
    bookings: await route("../src/app/api/bookings/route.js"),
    cancel: await route("../src/app/api/bookings/[id]/route.js"),
  };
}

export function orderData() {
  return { customerName: "Test Customer", phone: "01012345678", deliveryAddress: "Test address, Cairo",
    items: [{ id: 1, quantity: 2 }, { id: 2, quantity: 1 }] };
}

export function bookingData() {
  return { customerName: "Test Customer", phone: "01012345678", bookingDate: "2099-01-15", bookingTime: "19:00", guests: 4 };
}

export function request(body, key = crypto.randomUUID()) {
  return new Request("https://test.invalid/api", { method: "POST",
    headers: { "Content-Type": "application/json", ...(key ? { "Idempotency-Key": key } : {}) },
    body: JSON.stringify(body) });
}
