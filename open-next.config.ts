import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({
  externalPackages: [
    "@prisma/adapter-d1",
    "@prisma/client",
    "bcryptjs",
    "jose",
    "qrcode",
  ],
});
