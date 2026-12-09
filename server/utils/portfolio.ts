import {
  isPortfolioFilterKey,
  portfolioCategories,
  type PortfolioCardLayout,
  type PortfolioCategoryKey,
  type PortfolioProject,
  type PortfolioVisual
} from '../../app/data/projects';
import { listAdminProjects } from './admin-data';
import type { LocalizedString, Project } from '~~/types';

const emptyLocalized = (): LocalizedString => ({ en: '', fa: '' });

const visualForCategory = (category: PortfolioCategoryKey): PortfolioVisual => {
  if (category === 'ecommerce') {
    return { tone: 'primary', composition: 'commerce' };
  }

  if (category === 'mobileApps') {
    return { tone: 'accent', composition: 'mobile' };
  }

  if (category === 'adminPanels') {
    return { tone: 'cool', composition: 'dashboard' };
  }

  if (category === 'backendSystems') {
    return { tone: 'mono', composition: 'backend' };
  }

  if (category === 'webApps') {
    return { tone: 'warm', composition: 'dashboard' };
  }

  return { tone: 'accent', composition: 'editorial' };
};

const layoutForCategory = (category: PortfolioCategoryKey): PortfolioCardLayout => {
  if (category === 'mobileApps') {
    return 'portrait';
  }

  if (category === 'ecommerce' || category === 'websites') {
    return 'landscape';
  }

  return 'standard';
};

const resolveCategory = (categoryId?: string): PortfolioCategoryKey => {
  if (categoryId && isPortfolioFilterKey(categoryId) && categoryId !== 'all') {
    return categoryId;
  }

  if (categoryId && (portfolioCategories as readonly string[]).includes(categoryId)) {
    return categoryId as PortfolioCategoryKey;
  }

  return 'websites';
};

const coverUrl = (project: Project) => project.coverImage?.url || undefined;
const mobileUrl = (project: Project) => project.mobileImage?.url || coverUrl(project);

export const projectToPortfolioProject = (project: Project): PortfolioProject => {
  const category = resolveCategory(project.categoryId || project.category?.slug);
  const desktop = coverUrl(project);
  const mobile = mobileUrl(project);
  const overview = project.overview || project.shortDescription;
  const fullDescription = project.fullDescription || project.shortDescription;

  return {
    id: project.id || project.slug,
    slug: project.slug,
    title: project.title,
    ...(desktop || mobile
      ? {
          media: {
            ...(desktop ? { desktop, tablet: desktop } : {}),
            ...(mobile ? { mobile } : desktop ? { mobile: desktop } : {})
          }
        }
      : {}),
    shortDescription: project.shortDescription,
    fullDescription,
    category,
    services: (project.services || []).filter((service): service is PortfolioCategoryKey => {
      return (portfolioCategories as readonly string[]).includes(service);
    }),
    technologies: project.technologies || [],
    coverVisual: visualForCategory(category),
    gallery: (project.gallery || []).map((asset, index) => ({
      id: asset.key || `gallery-${index + 1}`,
      title: asset.alt || project.title,
      caption: asset.alt || emptyLocalized(),
      orientation: 'landscape' as const,
      visual: visualForCategory(category)
    })),
    ...(project.demoUrl ? { demoUrl: project.demoUrl } : {}),
    ...(project.projectUrl ? { projectUrl: project.projectUrl } : {}),
    ...(project.pricing ? { pricing: project.pricing } : {}),
    ...(project.timeline ? { timeline: project.timeline } : {}),
    year: project.year || String(new Date().getFullYear()),
    featured: Boolean(project.featured),
    status: project.status,
    overview,
    challenge: project.challenge || emptyLocalized(),
    solution: project.solution || emptyLocalized(),
    keyFeatures: project.keyFeatures || [],
    results: [],
    layout: layoutForCategory(category)
  };
};

export const listPublishedPortfolioProjects = async () => {
  const projects = await listAdminProjects();

  return projects
    .filter((project) => project.status === 'published')
    .map((project) => projectToPortfolioProject(project));
};

export const getPublishedPortfolioProjectBySlug = async (slug: string) => {
  const projects = await listPublishedPortfolioProjects();
  return projects.find((project) => project.slug === slug);
};
