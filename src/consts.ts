import type { Site, Page, Links, Socials } from "@types"

// Global
export const SITE: Site = {
  TITLE: "GooDongWoo",
  DESCRIPTION: "DongWoo Goo (구동우) — Software Engineer & AI Systems portfolio, publications, and technical blog.",
  AUTHOR: "DongWoo Goo",
}

// Work Page
export const WORK: Page = {
  TITLE: "Work",
  DESCRIPTION: "Professional experience, training, and academic background.",
}

// Blog Page
export const BLOG: Page = {
  TITLE: "Blog",
  DESCRIPTION: "Technical deep dives on AI agents, RAG architectures, and software systems.",
}

// Publications Page
export const PUBLICATIONS: Page = {
  TITLE: "Publications",
  DESCRIPTION: "Peer-reviewed journal articles and research preprints on efficient deep learning.",
}

// Projects Page
export const PROJECTS: Page = {
  TITLE: "Projects",
  DESCRIPTION: "Public open-source tools, full-stack systems, and engineering projects.",
}

// Repositories Page
export const REPOSITORIES: Page = {
  TITLE: "Repositories",
  DESCRIPTION: "Selected public GitHub repositories across AI tooling, web systems, and research code.",
}

// CV Page
export const CV: Page = {
  TITLE: "CV",
  DESCRIPTION: "Curriculum Vitae of DongWoo Goo (구동우) in English and Korean.",
}

// Search Page
export const SEARCH: Page = {
  TITLE: "Search",
  DESCRIPTION: "Search all blog posts and projects by keyword.",
}

// Links (al-folio inspired top navigation inside Astro Sphere)
export const LINKS: Links = [
  {
    TEXT: "Home",
    HREF: "/",
  },
  {
    TEXT: "Work",
    HREF: "/work",
  },
  {
    TEXT: "Blog",
    HREF: "/blog",
  },
  {
    TEXT: "Publications",
    HREF: "/publications",
  },
  {
    TEXT: "Projects",
    HREF: "/projects",
  },
  {
    TEXT: "Repositories",
    HREF: "/repositories",
  },
  {
    TEXT: "CV",
    HREF: "/cv",
  },
]

// Socials
export const SOCIALS: Socials = [
  {
    NAME: "Email",
    ICON: "email",
    TEXT: "gdw9947@gmail.com",
    HREF: "mailto:gdw9947@gmail.com",
  },
  {
    NAME: "GitHub",
    ICON: "github",
    TEXT: "github.com/GooDongWoo",
    HREF: "https://github.com/GooDongWoo",
  },
  {
    NAME: "LinkedIn",
    ICON: "linkedin",
    TEXT: "linkedin.com/in/dongwoo-goo",
    HREF: "https://www.linkedin.com/in/dongwoo-goo-43b270293/",
  },
]
