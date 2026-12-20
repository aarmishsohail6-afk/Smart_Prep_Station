import type { Metadata } from "next";
import ContactClient from "./ContactClient";

export const metadata: Metadata = {
  title: "Contact Us | Smart Prep Station",
  description: "Get in touch with the Smart Prep Station team.",
};

export default function ContactPage() {
  return <ContactClient />;
}