"use client";

import { useState, type CSSProperties } from "react";
import { ProjectCard } from "@/components/ui/ProjectCard";

type Project = {
  category: string;
  title: string;
  description: string;
  backTitle: string;
  backDescription: string;
  highlightBackDescription?: boolean;
  backDescriptionNoWrapDesktop?: boolean;
  backDescription2?: string;
  highlightBackDescription2?: boolean;
  caseStudies?: { href: string; label: string; image?: string; outcome?: string }[];
  companyLinks?: {
    href: string;
    linkLabel: string;
    previewImages?: string[];
  }[];
  href?: string;
  linkLabel?: string;
  linkInline?: boolean;
  accent: string;
};

export function ProjectCards({ projects }: { projects: Project[] }) {
  const [flippedProject, setFlippedProject] = useState<string | null>(null);

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {projects.map((project, index) => (
        <ProjectCard
          key={project.title}
          {...project}
          className="scroll-reveal stagger-card"
          style={{ "--stagger-delay": `${index * 100}ms` } as CSSProperties}
          isFlipped={flippedProject === project.title}
          onFlip={() =>
            setFlippedProject((current) =>
              current === project.title ? null : project.title,
            )
          }
        />
      ))}
    </div>
  );
}
