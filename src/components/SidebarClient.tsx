"use client";

import Sidebar from "./Sidebar";

export default function SidebarClient(props: {
  selectedCategory: string | null;
  activeLesson: string | null;
}) {
  return <Sidebar {...props} />;
}
