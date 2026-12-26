import { defineCloudflareConfig } from "@opennextjs/cloudflare";
// import r2IncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";

export default defineCloudflareConfig({
  // Enable R2 incremental cache once a bucket is provisioned:
  // incrementalCache: r2IncrementalCache,
});
