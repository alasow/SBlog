// src/components/mdx-wrapper.tsx
'use client';
import { MDXProvider } from '@mdx-js/react';
import { ReactNode } from 'react';

const components = {
  // define your custom MDX components here
};

export default function MDXWrapper({ children }: { children: ReactNode }) {
  return <MDXProvider components={components}>{children}</MDXProvider>;
}
