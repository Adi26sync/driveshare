import type { Metadata } from "next";
import { StyleguideClient } from "./styleguide-client";

export const metadata: Metadata = {
  title: "Style guide",
  description:
    "Every DriveShare design-system primitive in every state — the Phase 0 deliverable.",
};

export default function StyleguidePage() {
  return <StyleguideClient />;
}
