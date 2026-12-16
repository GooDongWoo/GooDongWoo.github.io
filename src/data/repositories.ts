export interface Repository {
  name: string
  category: "AI & MCP" | "Web & Full-Stack" | "Research" | "Utilities & PS"
  language: string
  description: string
  url: string
  updated: string
}

export const PUBLIC_REPOSITORIES: Repository[] = [
  {
    name: "obsidian-knowledge-mcp",
    category: "AI & MCP",
    language: "Python",
    description: "Local-first Obsidian vault indexing and MCP hybrid RAG server (Qdrant + BGE-m3-ko + BM25 + Cross-Encoder Reranker) with Single HTTP Daemon architecture.",
    url: "https://github.com/GooDongWoo/obsidian-knowledge-mcp",
    updated: "2026-12",
  },
  {
    name: "ax-issue-portal",
    category: "Web & Full-Stack",
    language: "TypeScript",
    description: "Next.js App Router issue intake portal with Outbox-Lite HMAC-SHA256 Webhook triggers and Human-in-the-Loop approval APIs for Python AI pipelines.",
    url: "https://github.com/GooDongWoo/ax-issue-portal",
    updated: "2026-12",
  },
  {
    name: "toefl-agent-studio",
    category: "AI & MCP",
    language: "Python",
    description: "Interactive AI agent workflow studio designed for structured TOEFL practice and evaluation.",
    url: "https://github.com/GooDongWoo/toefl-agent-studio",
    updated: "2026-12",
  },
  {
    name: "korean-english-speaking-coach",
    category: "AI & MCP",
    language: "Python",
    description: "Feedback-first, conclusion-first English speaking coach Agent Skill for Korean learners with local weakness logging.",
    url: "https://github.com/GooDongWoo/korean-english-speaking-coach",
    updated: "2026-12",
  },
  {
    name: "tech-trend-blog-automator",
    category: "AI & MCP",
    language: "Python",
    description: "Evidence-led technical trend analysis and Markdown blog drafting automation pipeline.",
    url: "https://github.com/GooDongWoo/tech-trend-blog-automator",
    updated: "2026-10",
  },
  {
    name: "branchy_fast_r_cnn_net",
    category: "Research",
    language: "Jupyter Notebook",
    description: "Research implementation of Multi-Exit Faster R-CNN (MEF) with Lyapunov dynamic exit selection (J-KICS 2025).",
    url: "https://github.com/GooDongWoo/branchy_fast_r_cnn_net",
    updated: "2024-06",
  },
  {
    name: "me_ensemble",
    category: "Research",
    language: "Jupyter Notebook",
    description: "Dynamic entropy-weighted ensemble experiments for multi-exit ResNet and Vision Transformer models (SSRN 2025).",
    url: "https://github.com/GooDongWoo/me_ensemble",
    updated: "2025-01",
  },
  {
    name: "multi-exit-resnet",
    category: "Research",
    language: "Python",
    description: "PyTorch multi-exit ResNet training and evaluation scripts for adaptive inference.",
    url: "https://github.com/GooDongWoo/multi-exit-resnet",
    updated: "2024-12",
  },
  {
    name: "kyunghee_score_alarm_chrome_extension",
    category: "Utilities & PS",
    language: "JavaScript",
    description: "Automated Kyung Hee University portal grade tracker and instant browser notification extension.",
    url: "https://github.com/GooDongWoo/kyunghee_score_alarm_chrome_extension",
    updated: "2025-06",
  },
  {
    name: "ProblemSolving",
    category: "Utilities & PS",
    language: "C++",
    description: "Competitive programming & algorithm solutions archived from Baekjoon Online Judge (Solved.ac Platinum 1).",
    url: "https://github.com/GooDongWoo/ProblemSolving",
    updated: "2026-11",
  },
]
