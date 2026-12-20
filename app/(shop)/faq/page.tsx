import type { Metadata } from "next";
import FaqClient from "./FaqClient";

export const metadata: Metadata = {
  title: "FAQ | Smart Prep Station",
  description: "Find answers to frequently asked questions about Smart Prep Station.",
};

export default function FaqPage() {
  return <FaqClient />;
}