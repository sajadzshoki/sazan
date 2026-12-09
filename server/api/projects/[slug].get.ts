import { getPublishedPortfolioProjectBySlug } from '../../utils/portfolio';

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug');

  if (!slug) {
    throw createError({ statusCode: 400, statusMessage: 'Project slug is required' });
  }

  const project = await getPublishedPortfolioProjectBySlug(slug);

  if (!project) {
    throw createError({ statusCode: 404, statusMessage: 'Project not found' });
  }

  return project;
});
