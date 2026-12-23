import type { Metadata } from "next";
import { ProjectList } from "@/components/features/projects/project-list";

export const metadata: Metadata = { title: "Project · Task Management" };

export default function ProjectsPage() {
  return <ProjectList />;
}
