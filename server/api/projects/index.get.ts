import { listPublishedPortfolioProjects } from '../../utils/portfolio';

export default defineEventHandler(async () => {
  return listPublishedPortfolioProjects();
});
