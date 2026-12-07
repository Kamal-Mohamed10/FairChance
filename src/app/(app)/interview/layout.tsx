import type { Metadata } from "next";

export const metadata: Metadata = { title: "Interview Coach" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
