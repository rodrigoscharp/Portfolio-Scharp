import type { Metadata } from "next";
import PageShell from "@/components/PageShell";
import Career from "@/components/Career";
import ProjectGrid from "@/components/ProjectGrid";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Career path, case studies and selected projects by Rodrigo Scharp — Muno, MyHub, Campo, PixLab and more.",
};

export default function WorkPage() {
  return (
    <PageShell>
      <ProjectGrid />
      <Career />
    </PageShell>
  );
}
