"use client";

import { useMDXComponent } from "next-contentlayer/hooks"; // Or "mdx-bundler/client" if you're using mdx-bundler
import { CodeBlock } from "@/components/CodeBlock";

const components = {
  CodeBlock,
  // Add more shared MDX components here
};

export default function MdxRenderer({ code }: { code: string }) {
  const Component = useMDXComponent(code);
  return <Component components={components} />;
}
