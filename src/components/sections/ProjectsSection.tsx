"use client";

import React, { useState } from "react";
import { ExternalLink, Globe, ImageIcon, X } from "lucide-react";
import { PROJECT_CATEGORIES, PROJECTS_DATA } from "@/data/portfolio";
import { handleTabListKeyDown } from "@/lib/ui/keyboard-nav";
import type {
  ProjectCategory,
  ProjectCategoryId,
  ProjectItem,
} from "@/types/portfolio";

interface ProjectsSectionProps {
  categories?: ProjectCategory[];
  projects?: ProjectItem[];
  showActivePill?: boolean;
  onActivateSubBar?: () => void;
}

export function ProjectsSection({
  categories = PROJECT_CATEGORIES,
  projects = PROJECTS_DATA,
  showActivePill = true,
  onActivateSubBar,
}: ProjectsSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ProjectCategoryId>(
    categories[0]?.id ?? "web-1"
  );
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  const filteredProjects = projects.filter(
    (project) => project.categoryId === activeCategory
  );

  return (
    <section
      aria-label="Projects"
      className="mx-auto max-w-[1160px] px-4 pt-2 pb-14 sm:px-8"
    >
      {/* Sub-navigation Category Pills */}
      <div
        role="tablist"
        data-tablist-container
        data-nav-bar="sub"
        aria-label="Project Categories"
        className="flex flex-wrap items-center justify-center gap-2.5"
      >
        {categories.map((category) => {
          const isActive = category.id === activeCategory;
          return (
            <button
              key={category.id}
              type="button"
              role="tab"
              data-tab-id={category.id}
              aria-selected={isActive}
              onClick={() => {
                onActivateSubBar?.();
                setActiveCategory(category.id);
              }}
              onKeyDown={(e) =>
                handleTabListKeyDown(
                  e,
                  categories.map((c) => c.id),
                  category.id,
                  (id) => {
                    onActivateSubBar?.();
                    setActiveCategory(id);
                  }
                )
              }
              className={`rounded-full px-5 py-1.5 text-[12.5px] font-medium transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 ${
                isActive && showActivePill
                  ? "bg-gradient-to-r from-[#4F46E5] to-[#0EA5E9] text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-300 hover:text-indigo-600"
              }`}
            >
              {category.label}
            </button>
          );
        })}
      </div>

      {/* 2x2 Project Cards Grid */}
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        {filteredProjects.map((project) => (
          <article
            key={project.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-6 shadow-[0_1px_3px_rgba(15,23,42,0.02)] transition hover:border-indigo-200"
          >
            <div>
              <h3 className="text-[20px] font-medium text-slate-900">
                {project.title}
              </h3>
              <p className="mt-0.5 text-[12.5px] text-slate-500">
                {project.subtitle}
              </p>

              <p className="mt-4 text-[13.5px] leading-[1.6] text-slate-700">
                {project.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="theme-tag rounded-md bg-[#EEF2FF] px-2.5 py-1 text-[11px] font-medium text-[#4F46E5]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {project.imageUrl && (
                <a
                  href={project.imageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View screenshot for ${project.title}`}
                  className="group mt-4 block overflow-hidden rounded-xl border border-slate-200 bg-slate-50"
                >
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={project.imageUrl}
                      alt={`${project.title} screenshot`}
                      className="h-36 w-full object-cover transition duration-200 group-hover:scale-[1.02]"
                    />
                    <span className="absolute right-2 bottom-2 inline-flex items-center gap-1.5 rounded-md bg-slate-950/75 px-2.5 py-1.5 text-[11.5px] font-medium text-white shadow-sm">
                      <ImageIcon className="h-3.5 w-3.5" />
                      View Screenshot
                    </span>
                  </div>
                </a>
              )}
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setSelectedProject(project)}
                className="text-[13px] font-medium text-[#4F46E5] hover:underline cursor-pointer"
              >
                View Architecture &amp; Details
              </button>

              <div className="flex items-center gap-2">
                <a
                  href={project.liveUrl}
                  aria-label={`Open ${project.title} live demo`}
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
                <a
                  href={project.githubUrl}
                  aria-label={`Open ${project.title} repository`}
                  className="flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                >
                  <Globe className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Architecture & Details Modal */}
      {selectedProject && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-xs"
          onClick={() => setSelectedProject(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="project-modal-title"
                  className="text-[20px] font-semibold text-slate-900"
                >
                  {selectedProject.title}
                </h3>
                <p className="mt-0.5 text-[13px] text-slate-500">
                  {selectedProject.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-[14px] text-slate-600">
              {selectedProject.imageUrl && (
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <a
                    href={selectedProject.imageUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open full screenshot for ${selectedProject.title}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedProject.imageUrl}
                      alt={selectedProject.title}
                      className="h-48 w-full object-cover transition hover:brightness-95"
                    />
                  </a>
                </div>
              )}
              <p>{selectedProject.description}</p>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-[12px] font-semibold uppercase tracking-wider text-slate-700">
                  Architecture Overview
                </p>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600">
                  {selectedProject.architectureSummary}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedProject.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="theme-tag rounded-md bg-[#EEF2FF] px-2.5 py-1 text-[11.5px] font-medium text-[#4F46E5]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
