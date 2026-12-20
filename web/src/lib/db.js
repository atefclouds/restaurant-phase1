import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function getDB() {
  const { env } = await getCloudflareContext({
    async: true,
  });

  if (!env.DB) {
    throw new Error("D1 database binding is missing");
  }

  return env.DB;
}