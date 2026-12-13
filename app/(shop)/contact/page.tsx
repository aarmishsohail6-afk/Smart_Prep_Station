import type { Metadata } from "next";
import ContactClient from "./ContactClient";

export const metadata: Metadata = {
  title: "Contact Us | SmartPrep Station",
  description: "Get in touch with the SmartPrep Station team.",
};

export default function ContactPage() {
  return <ContactClient />;
}