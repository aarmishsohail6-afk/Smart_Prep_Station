import type { Metadata } from "next";
import FaqClient from "./FaqClient";

export const metadata: Metadata = {
  title: "FAQ | SmartPrep Station",
  description: "Find answers to frequently asked questions about SmartPrep Station.",
};

export default function FaqPage() {
  return <FaqClient />;
}