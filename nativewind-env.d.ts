/// <reference types="nativewind/types" />

declare module "*.md" {
  const content: string;
  export default content;
}

declare module "*.mdx" {
  const content: string;
  export default content;
}
