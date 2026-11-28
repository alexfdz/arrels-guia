// Files that scripts/deploy.sh copies into src/generated/ and wrangler bundles.
declare module "*.html" {
  const text: string;
  export default text;
}

declare module "*/guia.json" {
  const guide: unknown;
  export default guide;
}
