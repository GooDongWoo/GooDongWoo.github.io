export interface Publication {
  id: string
  year: number
  venueShort: string
  venueFull: string
  title: string
  authors: string
  role: string
  dateLabel: string
  summary: string
  abstract: string
  paperUrl: string
  paperLabel: string
  codeUrl?: string
  tags: string[]
  bibtex: string
}

export const PUBLICATIONS_LIST: Publication[] = [
  {
    id: "mef-jkics-2025",
    year: 2025,
    venueShort: "J-KICS (SCOPUS)",
    venueFull: "The Journal of Korean Institute of Communications and Information Sciences, Vol. 50, No. 2",
    title: "Multi-Exit Faster R-CNN (MEF): Adaptive Object Detection under Dynamic Computational Resources",
    authors: "DongWoo Goo (Co-first Author) et al.",
    role: "Co-first Author",
    dateLabel: "Feb 2025",
    summary: "Achieved over 50% latency reduction under constrained compute resources while preserving high detection precision (mAP 70.07%) via Lyapunov Drift-Plus-Penalty dynamic exit selection.",
    abstract:
      "We propose Multi-Exit Faster R-CNN (MEF), an adaptive object detection framework that attaches intermediate early-exit branches to a Faster R-CNN backbone and formulates runtime exit selection using Lyapunov Optimization (Drift-Plus-Penalty). Under fluctuating compute budgets, MEF reduces inference latency by over 50% while maintaining strong detection accuracy (70.07% mAP on PASCAL VOC).",
    paperUrl: "https://doi.org/10.7840/kics.2025.50.2.234",
    paperLabel: "DOI / Paper",
    codeUrl: "https://github.com/GooDongWoo/branchy_fast_r_cnn_net",
    tags: ["PyTorch", "Faster R-CNN", "Multi-Exit NN", "Lyapunov Optimization"],
    bibtex: `@article{goo2025mef,
  title   = {Multi-Exit Faster R-CNN (MEF): Adaptive Object Detection under Dynamic Computational Resources},
  author  = {Goo, DongWoo and others},
  journal = {The Journal of Korean Institute of Communications and Information Sciences (J-KICS)},
  volume  = {50},
  number  = {2},
  pages   = {234},
  year    = {2025},
  doi     = {10.7840/kics.2025.50.2.234}
}`,
  },
  {
    id: "dynamic-ensemble-ssrn-2025",
    year: 2025,
    venueShort: "SSRN Preprint",
    venueFull: "SSRN Electronic Journal (Abstract ID: 5123790)",
    title: "Dynamic Ensemble Strategy for Multi-Exit Neural Networks",
    authors: "DongWoo Goo et al.",
    role: "Author",
    dateLabel: "Feb 2025",
    summary: "Designed 10 early exits on ResNet-101 and ViT with temperature scaling and entropy-based confidence weighting, improving top-1 accuracy by +1.66%p on CIFAR-100 and +0.61%p on ImageNet-1K.",
    abstract:
      "Rather than discarding intermediate predictions in multi-exit neural networks, we treat early exits across ResNet-101 and Vision Transformer (ViT) backbones as specialized weak classifiers. Using temperature scaling and dynamic entropy thresholding to selectively ensemble confident intermediate exits, our strategy improves top-1 classification accuracy by +1.66%p on CIFAR-100 and +0.61%p on ImageNet-1K over static baselines.",
    paperUrl: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5123790",
    paperLabel: "SSRN Paper",
    codeUrl: "https://github.com/GooDongWoo/me_ensemble",
    tags: ["PyTorch", "ResNet-101", "Vision Transformer", "Ensemble Learning"],
    bibtex: `@article{goo2025dynamicensemble,
  title   = {Dynamic Ensemble Strategy for Multi-Exit Neural Networks},
  author  = {Goo, DongWoo and others},
  journal = {SSRN Electronic Journal},
  year    = {2025},
  url     = {https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5123790}
}`,
  },
]
