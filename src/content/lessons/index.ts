// src/content/lessons/index.ts

export const lessons: Record<string, () => Promise<{ default: React.ComponentType<any> }>> = {
  "algebra-basics": () => import("./algebra-basics.mdx"),
  "what-is-programming": () => import("./what-is-programming.mdx"),
};
