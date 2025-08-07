import type { MDXComponents } from 'mdx/types';

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    ...components,
    // Example: Map a custom component to an HTML tag or a custom name
    // h1: ({ children }) => <h1 style={{ color: 'blue' }}>{children}</h1>,
    // MyCustomComponent: MyActualReactComponent,
  };
}