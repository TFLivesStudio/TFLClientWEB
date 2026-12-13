import { defineCloudflareConfig } from "@opennextjs/cloudflare";
// No paid bindings: public upstream data uses the regional Workers Cache API.
export default defineCloudflareConfig({});
