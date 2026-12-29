import { validate } from "./catalog.js";
import { readdirSync, writeFileSync, readFileSync } from "node:fs";
import { strict as assert } from "node:assert";
import { join } from "node:path";

const dir = "dist";
const assets = readdirSync(join(dir, "assets"), { withFileTypes: true });
assert.deepEqual(readdirSync(dir).sort(), ["assets", "index.html"]);
// Check every public file, including generated HTML, JSON and headers.
const privateValues = Object.entries(process.env)
  .filter(
    ([k, v]) =>
      /TOKEN|SECRET|PASSWORD|SERVICE_ROLE|PRIVATE_KEY/.test(k) &&
      v &&
      v.length >= 12,
  )
  .map(([, v]) => Buffer.from(v));
function audit(bytes) {
  assert(
    !privateValues.some((value) => bytes.includes(value)),
    "Private variable in public output",
  );
  const text = bytes.toString("utf8");
  assert(
    !/sb_secret_[A-Za-z0-9_-]+|sbp_[A-Za-z0-9]{20,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|CLOUDFLARE_(?:PAGES_)?API_TOKEN|SUPABASE_ACCESS_TOKEN|BSD_API_TOKEN|postgres(?:ql)?:\/\/[^/]+@/.test(
      text,
    ),
    "Unexpected credential in public output",
  );
  assert(
    !/sb_publishable_|supabase\.co|kickx_action|\/rest\/v1\/|\/api\//i.test(
      text,
    ),
    "Read-only build must not include backend configuration or API routes",
  );
}
audit(readFileSync(join(dir, "index.html")));

let catalogCount = 0;
for (const file of assets) {
  assert(
    file.isFile() &&
      /^(?:[\w-]+\.woff2|index-[\w-]+\.css|index-[\w-]+\.js|season-[\w-]+\.json)$/.test(
        file.name,
      ),
  );
  const bytes = readFileSync(join(dir, "assets", file.name));
  audit(bytes);
  assert(bytes.length < 25 * 1024 * 1024);
  if (file.name.endsWith(".json")) {
    assert(file.name.startsWith("season-"));
    const catalog = JSON.parse(bytes.toString("utf8"));
    validate(catalog);
    catalogCount++;
  }
}
assert.equal(catalogCount, 1);
const sha = process.env.CF_PAGES_COMMIT_SHA;
if (sha) assert(/^[0-9a-f]{40}$/.test(sha), "Invalid Pages commit SHA");
const version = JSON.stringify({ commit: sha || null, mode: "market-preview" });
audit(Buffer.from(version));
writeFileSync(join(dir, "version.json"), version);
const notices = [
  "react",
  "react-dom",
  "scheduler",
  "lucide-react",
  "@fontsource-variable/inter",
].map(
  (name) =>
    name + "\n" + readFileSync(join("node_modules", name, "LICENSE"), "utf8"),
);
notices.push(
  "Pretendard Variable · Copyright 2021 The Pretendard Project Authors. SIL Open Font License 1.1 (included above).",
);
const licenses = notices.join("\n\n");
audit(Buffer.from(licenses));
writeFileSync(join(dir, "licenses.txt"), licenses);
const headers = {
  "Content-Security-Policy":
    "default-src 'self'; connect-src 'self'" +
    "; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
};
const rules = [
  "/*",
  ...Object.entries(headers).map(([name, value]) => "  " + name + ": " + value),
  "/assets/*",
  "  Cache-Control: public, max-age=31536000, immutable",
  "/",
  "  Cache-Control: no-cache",
  ...["/market", "/version.json", "/players/*"].flatMap((path) => [
    path,
    "  Cache-Control: no-cache",
  ]),
  "",
];
audit(Buffer.from(rules.join("\n")));
writeFileSync(join(dir, "_headers"), rules.join("\n"));
console.log("Static site checked. Only deploy the contents of", dir);
