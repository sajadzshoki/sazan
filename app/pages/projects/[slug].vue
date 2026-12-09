<script setup lang="ts">
import type { PortfolioProject } from '~/data/projects';
import { screenshotFor } from '~/utils/presentation';

const route = useRoute();
const localePath = useLocalePath();
const { t, locale } = useI18n();
const config = useRuntimeConfig();
const { formatDigits } = useLocaleDigits();
const { getProjectBySlug, getRelatedProjects, projects, localizeProject } = usePortfolio();

const routeSlug = Array.isArray(route.params.slug) ? route.params.slug[0] : route.params.slug;
const slug = String(routeSlug || '');

const { data: projectRecord } = await useAsyncData(
  `public-project-${slug}`,
  () => $fetch<PortfolioProject>(`/api/projects/${slug}`).catch(() => null)
);

if (!projectRecord.value) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Project not found'
  });
}

const project = computed(() => getProjectBySlug(slug) || localizeProject(projectRecord.value!));
const categoryLabel = computed(() => t(`portfolio.categories.${project.value.category}`));
const relatedProjects = computed(() => getRelatedProjects(project.value.raw, 3));
const nextProject = computed(() => {
  const list = projects.value;
  const index = list.findIndex((item) => item.slug === project.value.slug);

  if (index < 0 || list.length < 2) {
    return undefined;
  }

  return list[(index + 1) % list.length];
});
const heroDevice = computed(() => project.value.category === 'mobileApps' ? 'phone' as const : 'laptop' as const);
const liveUrl = computed(() => project.value.projectUrl || project.value.demoUrl || '');
const { embeddable } = useFrameEmbed(liveUrl);

const siteUrl = computed(() => String(config.public.siteUrl || 'https://sazan.studio').replace(/\/$/, ''));

const similarPath = computed(() => localePath({
  path: '/start-a-project',
  query: { similar: project.value.slug }
}));

const projectLinks = computed(() => {
  const links: Array<{ label: string; url: string }> = [];

  if (project.value.projectUrl) {
    links.push({ label: t('portfolio.detail.links.viewProduct'), url: project.value.projectUrl });
  }

  if (project.value.demoUrl) {
    links.push({ label: t('portfolio.detail.links.openDemo'), url: project.value.demoUrl });
  }

  return links;
});

const projectUrl = computed(() => `${siteUrl.value}${localePath(`/projects/${project.value.slug}`)}`);

usePublicSeo({
  title: () => project.value.title,
  description: () => project.value.shortDescription,
  type: 'article',
  structuredData: () => [
    {
      '@context': 'https://schema.org',
      '@type': 'CreativeWork',
      name: project.value.title,
      description: project.value.shortDescription,
      inLanguage: locale.value === 'fa' ? 'fa-IR' : 'en-US',
      dateCreated: project.value.year,
      genre: categoryLabel.value,
      url: projectUrl.value
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: t('navigation.links.home'),
          item: `${siteUrl.value}${localePath('/')}`
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: t('navigation.links.projects'),
          item: `${siteUrl.value}${localePath('/projects')}`
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: project.value.title,
          item: projectUrl.value
        }
      ]
    }
  ]
});
</script>

<template>
  <article>
    <section class="case-study-hero relative overflow-hidden border-b border-border">
      <BaseContainer>
        <div class="grid gap-10 py-14 md:py-16 lg:grid-cols-[0.58fr_0.42fr] lg:items-end lg:gap-12 lg:py-20">
          <div>
            <NuxtLink :to="localePath('/projects')" class="sazan-text-link text-sm">
              {{ t('portfolio.detail.backToProjects') }}
            </NuxtLink>

            <p class="sazan-eyebrow motion-fade-up mt-8 sm:mt-10">
              {{ categoryLabel }} / {{ formatDigits(project.year) }}
            </p>

            <h1 class="sazan-heading-xl motion-fade-up motion-delay-1 mt-6 max-w-5xl text-balance text-foreground">
              {{ project.title }}
            </h1>

            <p class="sazan-body-lg motion-fade-up motion-delay-2 mt-6 max-w-3xl text-pretty sm:mt-7">
              {{ project.shortDescription }}
            </p>

            <div class="motion-fade-up motion-delay-3 mt-8 flex flex-col gap-5 sm:mt-9 sm:flex-row sm:items-center sm:justify-between lg:max-w-3xl">
              <ul class="flex flex-wrap gap-2">
                <li v-for="service in project.services" :key="service">
                  <NuxtLink :to="localePath(`/services#${service}`)" class="sazan-chip sazan-focus">
                    {{ t(`home.services.items.${service}.title`) }}
                  </NuxtLink>
                </li>
              </ul>

              <div class="flex flex-wrap gap-3">
                <NuxtLink :to="similarPath" class="sazan-button-primary">
                  {{ t('portfolio.similar.action') }}
                </NuxtLink>
                <a
                  v-for="link in projectLinks"
                  :key="link.url"
                  :href="link.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="sazan-button-secondary"
                >
                  {{ link.label }}
                </a>
              </div>
            </div>
          </div>

          <div class="motion-fade-up motion-delay-2 mx-auto w-full max-w-xl">
            <DeviceFrame
              :type="heroDevice"
              :src="screenshotFor(project.media, heroDevice)"
              :alt="project.title"
              :title="project.title"
              :caption="categoryLabel"
              :live-url="liveUrl"
              :live="embeddable"
            />
            <p v-if="liveUrl" class="mt-4 text-sm leading-7 text-muted">
              {{ t('portfolio.detail.liveFrame') }}
            </p>
          </div>
        </div>
      </BaseContainer>
    </section>

    <section v-if="project.results.length" class="border-b border-border bg-foreground text-background">
      <BaseContainer>
        <div class="grid sm:grid-cols-3">
          <div
            v-for="result in project.results"
            :key="result.label"
            class="border-t border-background/12 py-6 first:border-t-0 sm:border-s sm:border-t-0 sm:px-7 sm:py-8 sm:first:border-s-0 sm:first:ps-0 sm:last:pe-0"
          >
            <p class="text-4xl font-black tracking-[-0.07em]">
              {{ result.value }}
            </p>
            <p class="mt-2 text-sm leading-6 text-background/62">
              {{ result.label }}
            </p>
          </div>
        </div>
      </BaseContainer>
    </section>

    <section class="sazan-section">
      <BaseContainer>
        <div class="grid gap-10 lg:grid-cols-[minmax(0,0.66fr)_minmax(19rem,0.34fr)] lg:items-start lg:gap-12">
          <div>
            <p class="sazan-eyebrow">
              {{ t('portfolio.detail.overview.eyebrow') }}
            </p>
            <h2 class="sazan-heading-lg mt-5 max-w-4xl text-balance text-foreground">
              {{ project.overview }}
            </h2>
            <p class="mt-6 max-w-3xl text-lg leading-8 text-muted sm:mt-7">
              {{ project.fullDescription }}
            </p>

            <div class="mt-10 grid gap-7 md:mt-12 md:grid-cols-2 md:gap-8">
              <div class="border-t border-border pt-5">
                <h3 class="sazan-meta text-foreground">
                  {{ t('portfolio.detail.challenge') }}
                </h3>
                <p class="mt-4 text-base leading-8 text-muted">
                  {{ project.challenge }}
                </p>
              </div>
              <div class="border-t border-border pt-5">
                <h3 class="sazan-meta text-foreground">
                  {{ t('portfolio.detail.solution') }}
                </h3>
                <p class="mt-4 text-base leading-8 text-muted">
                  {{ project.solution }}
                </p>
              </div>
            </div>

            <div class="mt-12 lg:mt-14">
              <h3 class="sazan-heading-lg text-foreground">
                {{ t('portfolio.detail.features.title') }}
              </h3>
              <ol class="mt-7 border-y border-border sm:mt-8">
                <li
                  v-for="(feature, index) in project.keyFeatures"
                  :key="feature"
                  class="grid gap-5 border-b border-border py-6 last:border-b-0 sm:grid-cols-[5rem_1fr]"
                >
                  <span class="service-index text-2xl">
                    {{ formatDigits(String(index + 1).padStart(2, '0')) }}
                  </span>
                  <span class="max-w-2xl text-xl font-bold leading-8 text-foreground">
                    {{ feature }}
                  </span>
                </li>
              </ol>
            </div>
          </div>

          <PortfolioProjectDetailsPanel :project="project" class="lg:sticky lg:top-28" />
        </div>
      </BaseContainer>
    </section>

    <PortfolioProjectGallery :items="project.gallery" />

    <PortfolioProjectVideo v-if="project.video" :video="project.video" />

    <section v-if="project.technologies.length" class="sazan-section-tight border-y border-border bg-surface/38">
      <BaseContainer>
        <div class="grid gap-8 lg:grid-cols-[0.35fr_0.65fr] lg:gap-10">
          <div>
            <p class="sazan-eyebrow">
              {{ t('portfolio.detail.technologies.eyebrow') }}
            </p>
            <h2 class="sazan-heading-lg mt-5 text-foreground">
              {{ t('portfolio.detail.technologies.title') }}
            </h2>
          </div>

          <ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <li
              v-for="technology in project.technologies"
              :key="technology"
              class="flex items-center justify-between rounded-2xl border border-border bg-background px-4 py-4 text-sm font-bold text-foreground"
            >
              <span>{{ technology }}</span>
              <span class="text-primary" aria-hidden="true">+</span>
            </li>
          </ul>
        </div>
      </BaseContainer>
    </section>

    <section v-if="nextProject" class="border-t border-border">
      <BaseContainer>
        <NuxtLink :to="localePath(`/projects/${nextProject.slug}`)" class="group sazan-focus flex flex-col gap-3 py-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p class="sazan-meta text-primary">
              {{ t('studio.work.next') }}
            </p>
            <p class="sazan-heading-lg mt-3 text-foreground">
              {{ nextProject.title }}
            </p>
          </div>
          <span class="text-sm font-semibold text-muted group-hover:text-primary">
            {{ t(`portfolio.categories.${nextProject.category}`) }}
            <span class="arrow-icon" aria-hidden="true">→</span>
          </span>
        </NuxtLink>
      </BaseContainer>
    </section>

    <section class="sazan-section-tight border-t border-border">
      <BaseContainer>
        <div class="grid gap-6 lg:grid-cols-[minmax(0,0.7fr)_auto] lg:items-end">
          <div>
            <p class="sazan-eyebrow">
              {{ t('portfolio.similar.eyebrow') }}
            </p>
            <h2 class="sazan-heading-lg mt-4 max-w-3xl text-balance text-foreground">
              {{ t('portfolio.similar.title') }}
            </h2>
            <p class="mt-4 max-w-2xl text-base leading-8 text-muted">
              {{ t('portfolio.similar.lead', { title: project.title }) }}
            </p>
          </div>
          <NuxtLink :to="similarPath" class="sazan-button-primary w-full sm:w-max">
            {{ t('portfolio.similar.action') }}
          </NuxtLink>
        </div>
      </BaseContainer>
    </section>

    <PortfolioRelatedProjects :projects="relatedProjects" />
  </article>
</template>
