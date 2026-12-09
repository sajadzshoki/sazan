<script setup lang="ts">
import type { Category, Project, PublishStatus, Service } from '~~/types';

defineI18nRoute(false);
definePageMeta({ layout: 'admin' });

type ProjectForm = {
  id: string;
  title: { en: string; fa: string };
  slug: string;
  shortDescription: { en: string; fa: string };
  fullDescription: { en: string; fa: string };
  overview: { en: string; fa: string };
  challenge: { en: string; fa: string };
  solution: { en: string; fa: string };
  keyFeaturesEn: string;
  keyFeaturesFa: string;
  categoryId: string;
  services: string[];
  technologies: string;
  coverImageUrl: string;
  coverImageKey: string;
  coverAlt: { en: string; fa: string };
  mobileImageUrl: string;
  mobileImageKey: string;
  mobileAlt: { en: string; fa: string };
  galleryRefs: string;
  videoUrl: string;
  demoUrl: string;
  projectUrl: string;
  pricing: {
    visibility: 'public' | 'private' | 'on-request';
    currency: string;
    min: string | number;
    max: string | number;
    note: { en: string; fa: string };
  };
  timeline: {
    durationWeeks: string | number;
    note: { en: string; fa: string };
  };
  year: string;
  featured: boolean;
  status: PublishStatus;
};

const { t, locale } = useI18n();
const { localize, formatDate, publishStatusLabel, publishStatusClass } = useAdminHelpers();
const formPanel = ref<HTMLElement | null>(null);

const { data, pending, error, refresh } = await useFetch<{
  projects: Project[];
  categories: Category[];
  services: Service[];
}>('/api/admin/projects');

const projects = computed(() => data.value?.projects || []);
const categories = computed(() => data.value?.categories || []);
const services = computed(() => data.value?.services || []);
const selectedId = ref<string>('');
const isSaving = ref(false);
const isDeleting = ref(false);
const isUploading = ref(false);
const isUploadingMobile = ref(false);
const successMessage = ref('');
const errorMessage = ref('');

const createBlankForm = (): ProjectForm => ({
  id: '',
  title: { en: '', fa: '' },
  slug: '',
  shortDescription: { en: '', fa: '' },
  fullDescription: { en: '', fa: '' },
  overview: { en: '', fa: '' },
  challenge: { en: '', fa: '' },
  solution: { en: '', fa: '' },
  keyFeaturesEn: '',
  keyFeaturesFa: '',
  categoryId: categories.value[0]?.id || categories.value[0]?.slug || '',
  services: [],
  technologies: '',
  coverImageUrl: '',
  coverImageKey: '',
  coverAlt: { en: '', fa: '' },
  mobileImageUrl: '',
  mobileImageKey: '',
  mobileAlt: { en: '', fa: '' },
  galleryRefs: '',
  videoUrl: '',
  demoUrl: '',
  projectUrl: '',
  pricing: {
    visibility: 'on-request',
    currency: 'USD',
    min: '',
    max: '',
    note: { en: '', fa: '' }
  },
  timeline: {
    durationWeeks: '',
    note: { en: '', fa: '' }
  },
  year: String(new Date().getFullYear()),
  featured: false,
  status: 'draft'
});

const form = reactive<ProjectForm>(createBlankForm());

const splitLines = (value: string) => value
  .split(/[\n,]/)
  .map((item) => item.trim())
  .filter(Boolean);

const optionalNumber = (value: string | number) => value === '' ? undefined : Number(value);

const projectToForm = (project: Project): ProjectForm => ({
  ...createBlankForm(),
  id: project.id || '',
  title: { en: project.title.en || '', fa: project.title.fa || '' },
  slug: project.slug,
  shortDescription: { en: project.shortDescription.en || '', fa: project.shortDescription.fa || '' },
  fullDescription: { en: project.fullDescription?.en || '', fa: project.fullDescription?.fa || '' },
  overview: { en: project.overview?.en || '', fa: project.overview?.fa || '' },
  challenge: { en: project.challenge?.en || '', fa: project.challenge?.fa || '' },
  solution: { en: project.solution?.en || '', fa: project.solution?.fa || '' },
  keyFeaturesEn: (project.keyFeatures || []).map((item) => item.en || '').filter(Boolean).join('\n'),
  keyFeaturesFa: (project.keyFeatures || []).map((item) => item.fa || '').filter(Boolean).join('\n'),
  categoryId: project.categoryId || '',
  services: [...(project.services || [])],
  technologies: (project.technologies || []).join('\n'),
  coverImageUrl: project.coverImage?.url || '',
  coverImageKey: project.coverImage?.key || '',
  coverAlt: { en: project.coverImage?.alt?.en || project.title.en || '', fa: project.coverImage?.alt?.fa || project.title.fa || '' },
  mobileImageUrl: project.mobileImage?.url || '',
  mobileImageKey: project.mobileImage?.key || '',
  mobileAlt: {
    en: project.mobileImage?.alt?.en || project.coverImage?.alt?.en || project.title.en || '',
    fa: project.mobileImage?.alt?.fa || project.coverImage?.alt?.fa || project.title.fa || ''
  },
  galleryRefs: (project.gallery || []).map((asset) => asset.url || asset.key).join('\n'),
  videoUrl: project.videoUrl || project.videos?.[0]?.url || '',
  demoUrl: project.demoUrl || '',
  projectUrl: project.projectUrl || '',
  pricing: {
    visibility: project.pricing?.visibility || 'on-request',
    currency: project.pricing?.currency || 'USD',
    min: project.pricing?.min ?? '',
    max: project.pricing?.max ?? '',
    note: { en: project.pricing?.note?.en || '', fa: project.pricing?.note?.fa || '' }
  },
  timeline: {
    durationWeeks: project.timeline?.durationWeeks ?? '',
    note: { en: project.timeline?.note?.en || '', fa: project.timeline?.note?.fa || '' }
  },
  year: project.year || '',
  featured: Boolean(project.featured),
  status: project.status || 'draft'
});

const applyForm = (nextForm: ProjectForm) => {
  Object.assign(form, nextForm);
};

const formToPayload = (source: ProjectForm) => ({
  id: source.id || undefined,
  title: source.title,
  slug: source.slug,
  shortDescription: source.shortDescription,
  fullDescription: source.fullDescription,
  overview: source.overview,
  challenge: source.challenge,
  solution: source.solution,
  keyFeaturesEn: splitLines(source.keyFeaturesEn),
  keyFeaturesFa: splitLines(source.keyFeaturesFa),
  categoryId: source.categoryId,
  services: source.services,
  technologies: splitLines(source.technologies),
  coverImageUrl: source.coverImageUrl,
  coverImageKey: source.coverImageKey,
  coverAlt: source.coverAlt,
  mobileImageUrl: source.mobileImageUrl,
  mobileImageKey: source.mobileImageKey,
  mobileAlt: source.mobileAlt,
  galleryRefs: splitLines(source.galleryRefs),
  videoUrl: source.videoUrl,
  demoUrl: source.demoUrl,
  projectUrl: source.projectUrl,
  pricing: {
    visibility: source.pricing.visibility,
    currency: source.pricing.currency,
    min: optionalNumber(source.pricing.min),
    max: optionalNumber(source.pricing.max),
    note: source.pricing.note
  },
  timeline: {
    durationWeeks: optionalNumber(source.timeline.durationWeeks),
    note: source.timeline.note
  },
  year: source.year,
  featured: source.featured,
  status: source.status
});

const getCategoryLabel = (categoryId?: string) => {
  const category = categories.value.find((item) => item.id === categoryId || item.slug === categoryId);
  return localize(category?.title) || categoryId || '—';
};

const isEditing = computed(() => Boolean(selectedId.value));
const previewUrl = computed(() => form.slug ? `/${locale.value}/projects/${form.slug}` : '');
const coverPreview = computed(() => form.coverImageUrl || '');
const mobilePreview = computed(() => form.mobileImageUrl || '');

const scrollToForm = async () => {
  await nextTick();
  formPanel.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

const newProject = async () => {
  selectedId.value = '';
  successMessage.value = '';
  errorMessage.value = '';
  applyForm(createBlankForm());
  await scrollToForm();
};

const editProject = async (project: Project) => {
  selectedId.value = project.id || '';
  successMessage.value = '';
  errorMessage.value = '';
  applyForm(projectToForm(project));
  await scrollToForm();
};

const saveProject = async () => {
  isSaving.value = true;
  errorMessage.value = '';
  successMessage.value = '';

  try {
    const payload = formToPayload(form);

    if (isEditing.value) {
      await $fetch(`/api/admin/projects/${selectedId.value}`, {
        method: 'PATCH',
        body: payload
      });
    } else {
      const result = await $fetch<{ project: Project }>('/api/admin/projects', {
        method: 'POST',
        body: payload
      });
      selectedId.value = result.project.id || '';
    }

    await refresh();
    const refreshed = projects.value.find((project) => project.id === selectedId.value);
    if (refreshed) {
      applyForm(projectToForm(refreshed));
    }
    successMessage.value = t('admin.states.saved');
  } catch {
    errorMessage.value = t('admin.states.saveError');
  } finally {
    isSaving.value = false;
  }
};

const deleteProject = async (project: Project) => {
  if (!project.id || !confirm(t('admin.confirm.deleteProject', { title: localize(project.title) }))) {
    return;
  }

  isDeleting.value = true;
  errorMessage.value = '';

  try {
    await $fetch(`/api/admin/projects/${project.id}`, { method: 'DELETE' });
    await refresh();
    if (selectedId.value === project.id) {
      await newProject();
    }
  } catch {
    errorMessage.value = t('admin.states.deleteError');
  } finally {
    isDeleting.value = false;
  }
};

const patchProject = async (project: Project, patch: Partial<Project>) => {
  if (!project.id) {
    return;
  }

  const nextForm = projectToForm({ ...project, ...patch });

  await $fetch(`/api/admin/projects/${project.id}`, {
    method: 'PATCH',
    body: formToPayload(nextForm)
  });
  await refresh();
};

const uploadMedia = async (file: File) => {
  const body = new FormData();
  body.append('file', file);
  return $fetch<{ asset: { url?: string; key: string } }>('/api/admin/media/upload', {
    method: 'POST',
    body
  });
};

const handleUpload = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (!file) {
    return;
  }

  isUploading.value = true;
  errorMessage.value = '';

  try {
    const result = await uploadMedia(file);
    form.coverImageUrl = result.asset.url || '';
    form.coverImageKey = result.asset.key;
    successMessage.value = t('admin.media.uploaded');
  } catch {
    errorMessage.value = t('admin.media.uploadError');
  } finally {
    isUploading.value = false;
    input.value = '';
  }
};

const handleMobileUpload = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (!file) {
    return;
  }

  isUploadingMobile.value = true;
  errorMessage.value = '';

  try {
    const result = await uploadMedia(file);
    form.mobileImageUrl = result.asset.url || '';
    form.mobileImageKey = result.asset.key;
    successMessage.value = t('admin.media.uploadedMobile');
  } catch {
    errorMessage.value = t('admin.media.uploadError');
  } finally {
    isUploadingMobile.value = false;
    input.value = '';
  }
};

const clearCover = () => {
  form.coverImageUrl = '';
  form.coverImageKey = '';
};

const clearMobile = () => {
  form.mobileImageUrl = '';
  form.mobileImageKey = '';
};

useHead({ title: () => t('admin.nav.projects') });
</script>

<template>
  <div class="grid gap-6">
    <section class="admin-card overflow-hidden">
      <div class="flex flex-col gap-3 border-b border-border p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 class="text-xl font-black">{{ t('admin.projects.title') }}</h2>
          <p class="mt-1 text-sm text-muted">{{ t('admin.projects.description') }}</p>
        </div>
        <button class="sazan-button-primary" type="button" @click="newProject">
          {{ t('admin.actions.new') }}
        </button>
      </div>

      <div v-if="pending" class="admin-empty">{{ t('admin.states.loading') }}</div>
      <div v-else-if="error" class="admin-empty text-primary">{{ t('admin.states.loadError') }}</div>
      <div v-else-if="!projects.length" class="admin-empty">
        <p>{{ t('admin.states.empty') }}</p>
        <button class="sazan-button-secondary mt-4" type="button" @click="newProject">
          {{ t('admin.actions.new') }}
        </button>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="admin-table">
          <thead>
            <tr>
              <th>{{ t('admin.fields.cover') }}</th>
              <th>{{ t('admin.fields.title') }}</th>
              <th>{{ t('admin.fields.status') }}</th>
              <th>{{ t('admin.fields.category') }}</th>
              <th>{{ t('admin.fields.updatedAt') }}</th>
              <th>{{ t('admin.fields.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="project in projects" :key="project.id" :class="selectedId === project.id ? 'bg-primary/6' : ''">
              <td>
                <div class="admin-thumb">
                  <img
                    v-if="project.coverImage?.url"
                    :src="project.coverImage.url"
                    :alt="localize(project.coverImage.alt) || localize(project.title)"
                  >
                  <span v-else>—</span>
                </div>
              </td>
              <td>
                <button class="text-start font-semibold text-foreground hover:text-primary" type="button" @click="editProject(project)">
                  {{ localize(project.title) }}
                </button>
                <p class="mt-1 text-xs text-muted">/{{ project.slug }}</p>
              </td>
              <td>
                <span class="admin-badge" :class="publishStatusClass(project.status)">
                  {{ publishStatusLabel(project.status) }}
                </span>
              </td>
              <td>{{ getCategoryLabel(project.categoryId) }}</td>
              <td>{{ formatDate(project.updatedAt) }}</td>
              <td>
                <div class="flex flex-wrap gap-2">
                  <button class="admin-action" type="button" @click="editProject(project)">{{ t('admin.actions.edit') }}</button>
                  <button class="admin-action" type="button" @click="patchProject(project, { status: project.status === 'published' ? 'draft' : 'published' })">
                    {{ project.status === 'published' ? t('admin.actions.unpublish') : t('admin.actions.publish') }}
                  </button>
                  <button class="admin-action" type="button" @click="patchProject(project, { featured: !project.featured })">
                    {{ project.featured ? t('admin.actions.unfeature') : t('admin.actions.feature') }}
                  </button>
                  <button class="admin-action text-primary" type="button" :disabled="isDeleting" @click="deleteProject(project)">{{ t('admin.actions.delete') }}</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section ref="formPanel" class="admin-card p-5">
      <div class="mb-5 flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 class="text-xl font-black">{{ isEditing ? t('admin.projects.editTitle') : t('admin.projects.newTitle') }}</h2>
          <p class="mt-1 text-sm text-muted">{{ t('admin.projects.formHint') }}</p>
        </div>
        <NuxtLink v-if="previewUrl && form.status === 'published'" :to="previewUrl" class="sazan-button-secondary" target="_blank">
          {{ t('admin.actions.preview') }}
        </NuxtLink>
      </div>

      <p class="admin-page-note mb-6">{{ t('admin.projects.whereUsed') }}</p>

      <form class="grid gap-6" @submit.prevent="saveProject">
        <div class="admin-form-grid">
          <label class="admin-field">
            <span>{{ t('admin.fields.titleEn') }}</span>
            <p class="admin-field-hint">{{ t('admin.hints.projectTitle') }}</p>
            <input v-model="form.title.en" class="admin-input" required :placeholder="t('admin.placeholders.titleEn')">
          </label>
          <label class="admin-field">
            <span>{{ t('admin.fields.titleFa') }}</span>
            <p class="admin-field-hint">{{ t('admin.hints.projectTitle') }}</p>
            <input v-model="form.title.fa" class="admin-input" dir="rtl" required :placeholder="t('admin.placeholders.titleFa')">
          </label>
          <label class="admin-field">
            <span>{{ t('admin.fields.slug') }}</span>
            <p class="admin-field-hint">{{ t('admin.hints.projectSlug') }}</p>
            <input v-model="form.slug" class="admin-input" required :placeholder="t('admin.placeholders.slug')">
          </label>
          <label class="admin-field">
            <span>{{ t('admin.fields.year') }}</span>
            <p class="admin-field-hint">{{ t('admin.hints.projectYear') }}</p>
            <input v-model="form.year" class="admin-input" :placeholder="t('admin.placeholders.year')">
          </label>
        </div>

        <div class="admin-form-grid">
          <label class="admin-field">
            <span>{{ t('admin.fields.shortDescriptionEn') }}</span>
            <p class="admin-field-hint">{{ t('admin.hints.projectShortDescription') }}</p>
            <textarea v-model="form.shortDescription.en" class="admin-textarea" required :placeholder="t('admin.placeholders.shortDescriptionEn')" />
          </label>
          <label class="admin-field">
            <span>{{ t('admin.fields.shortDescriptionFa') }}</span>
            <p class="admin-field-hint">{{ t('admin.hints.projectShortDescription') }}</p>
            <textarea v-model="form.shortDescription.fa" class="admin-textarea" dir="rtl" required :placeholder="t('admin.placeholders.shortDescriptionFa')" />
          </label>
          <label class="admin-field">
            <span>{{ t('admin.fields.fullDescriptionEn') }}</span>
            <p class="admin-field-hint">{{ t('admin.hints.projectFullDescription') }}</p>
            <textarea v-model="form.fullDescription.en" class="admin-textarea" :placeholder="t('admin.placeholders.fullDescriptionEn')" />
          </label>
          <label class="admin-field">
            <span>{{ t('admin.fields.fullDescriptionFa') }}</span>
            <p class="admin-field-hint">{{ t('admin.hints.projectFullDescription') }}</p>
            <textarea v-model="form.fullDescription.fa" class="admin-textarea" dir="rtl" :placeholder="t('admin.placeholders.fullDescriptionFa')" />
          </label>
        </div>

        <div class="admin-section-box">
          <h3>{{ t('admin.projects.caseStudy') }}</h3>
          <div class="admin-form-grid mt-4">
            <label class="admin-field">
              <span>{{ t('admin.fields.overviewEn') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectOverview') }}</p>
              <textarea v-model="form.overview.en" class="admin-textarea" :placeholder="t('admin.placeholders.overviewEn')" />
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.overviewFa') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectOverview') }}</p>
              <textarea v-model="form.overview.fa" class="admin-textarea" dir="rtl" :placeholder="t('admin.placeholders.overviewFa')" />
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.challengeEn') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectChallenge') }}</p>
              <textarea v-model="form.challenge.en" class="admin-textarea" :placeholder="t('admin.placeholders.challengeEn')" />
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.challengeFa') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectChallenge') }}</p>
              <textarea v-model="form.challenge.fa" class="admin-textarea" dir="rtl" :placeholder="t('admin.placeholders.challengeFa')" />
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.solutionEn') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectSolution') }}</p>
              <textarea v-model="form.solution.en" class="admin-textarea" :placeholder="t('admin.placeholders.solutionEn')" />
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.solutionFa') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectSolution') }}</p>
              <textarea v-model="form.solution.fa" class="admin-textarea" dir="rtl" :placeholder="t('admin.placeholders.solutionFa')" />
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.keyFeaturesEn') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectKeyFeatures') }}</p>
              <textarea v-model="form.keyFeaturesEn" class="admin-textarea" :placeholder="t('admin.placeholders.keyFeaturesEn')" />
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.keyFeaturesFa') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectKeyFeatures') }}</p>
              <textarea v-model="form.keyFeaturesFa" class="admin-textarea" dir="rtl" :placeholder="t('admin.placeholders.keyFeaturesFa')" />
            </label>
          </div>
        </div>

        <div class="admin-form-grid">
          <label class="admin-field">
            <span>{{ t('admin.fields.category') }}</span>
            <p class="admin-field-hint">{{ t('admin.hints.projectCategory') }}</p>
            <select v-model="form.categoryId" class="admin-input">
              <option value="">{{ t('admin.states.notSpecified') }}</option>
              <option v-for="category in categories" :key="category.id" :value="category.id || category.slug">
                {{ localize(category.title) }}
              </option>
            </select>
          </label>
          <label class="admin-field">
            <span>{{ t('admin.fields.status') }}</span>
            <p class="admin-field-hint">{{ t('admin.hints.projectStatus') }}</p>
            <select v-model="form.status" class="admin-input">
              <option v-for="status in ['draft', 'review', 'published', 'archived']" :key="status" :value="status">
                {{ publishStatusLabel(status) }}
              </option>
            </select>
          </label>
          <label class="admin-field">
            <span>{{ t('admin.fields.technologies') }}</span>
            <p class="admin-field-hint">{{ t('admin.hints.projectTechnologies') }}</p>
            <textarea v-model="form.technologies" class="admin-textarea" :placeholder="t('admin.placeholders.onePerLine')" />
          </label>
          <label class="admin-field">
            <span>{{ t('admin.fields.services') }}</span>
            <p class="admin-field-hint">{{ t('admin.hints.projectServices') }}</p>
            <select v-model="form.services" class="admin-input min-h-32" multiple>
              <option v-for="service in services" :key="service.id" :value="service.id || service.slug">
                {{ localize(service.title) }}
              </option>
            </select>
          </label>
        </div>

        <div class="admin-section-box">
          <h3>{{ t('admin.projects.media') }}</h3>
          <p class="admin-field-hint mt-2">{{ t('admin.hints.projectMediaSplit') }}</p>
          <div class="admin-form-grid mt-4">
            <div class="admin-field md:col-span-2">
              <span>{{ t('admin.media.uploadCover') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectCover') }}</p>
              <input class="admin-input" type="file" accept="image/*,video/mp4,video/webm,application/pdf" :disabled="isUploading" @change="handleUpload">
              <div v-if="coverPreview" class="admin-cover-preview">
                <img :src="coverPreview" :alt="form.coverAlt.en || form.title.en || 'Cover preview'">
                <button class="admin-action" type="button" @click="clearCover">{{ t('admin.actions.clearCover') }}</button>
              </div>
            </div>
            <label class="admin-field">
              <span>{{ t('admin.fields.coverImageUrl') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectCover') }}</p>
              <input v-model="form.coverImageUrl" class="admin-input" :placeholder="t('admin.placeholders.coverImageUrl')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.coverImageKey') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectCover') }}</p>
              <input v-model="form.coverImageKey" class="admin-input" :placeholder="t('admin.placeholders.coverImageKey')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.coverAltEn') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectCoverAlt') }}</p>
              <input v-model="form.coverAlt.en" class="admin-input" :placeholder="t('admin.placeholders.coverAltEn')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.coverAltFa') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectCoverAlt') }}</p>
              <input v-model="form.coverAlt.fa" class="admin-input" dir="rtl" :placeholder="t('admin.placeholders.coverAltFa')">
            </label>

            <div class="admin-field md:col-span-2">
              <span>{{ t('admin.media.uploadMobile') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectMobile') }}</p>
              <input class="admin-input" type="file" accept="image/*" :disabled="isUploadingMobile" @change="handleMobileUpload">
              <div v-if="mobilePreview" class="admin-cover-preview admin-cover-preview-mobile">
                <img :src="mobilePreview" :alt="form.mobileAlt.en || form.title.en || 'Mobile preview'">
                <button class="admin-action" type="button" @click="clearMobile">{{ t('admin.actions.clearMobile') }}</button>
              </div>
            </div>
            <label class="admin-field">
              <span>{{ t('admin.fields.mobileImageUrl') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectMobile') }}</p>
              <input v-model="form.mobileImageUrl" class="admin-input" :placeholder="t('admin.placeholders.mobileImageUrl')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.mobileImageKey') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectMobile') }}</p>
              <input v-model="form.mobileImageKey" class="admin-input" :placeholder="t('admin.placeholders.mobileImageKey')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.mobileAltEn') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectCoverAlt') }}</p>
              <input v-model="form.mobileAlt.en" class="admin-input" :placeholder="t('admin.placeholders.mobileAltEn')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.mobileAltFa') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectCoverAlt') }}</p>
              <input v-model="form.mobileAlt.fa" class="admin-input" dir="rtl" :placeholder="t('admin.placeholders.mobileAltFa')">
            </label>

            <label class="admin-field md:col-span-2">
              <span>{{ t('admin.fields.galleryRefs') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectGallery') }}</p>
              <textarea v-model="form.galleryRefs" class="admin-textarea" :placeholder="t('admin.placeholders.oneMediaPerLine')" />
            </label>
          </div>
        </div>

        <div class="admin-section-box">
          <h3>{{ t('admin.projects.linksPricingTimeline') }}</h3>
          <div class="admin-form-grid mt-4">
            <label class="admin-field">
              <span>{{ t('admin.fields.videoUrl') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectLinks') }}</p>
              <input v-model="form.videoUrl" class="admin-input" :placeholder="t('admin.placeholders.videoUrl')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.demoUrl') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectDemoUrl') }}</p>
              <input v-model="form.demoUrl" class="admin-input" :placeholder="t('admin.placeholders.demoUrl')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.projectUrl') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectProjectUrl') }}</p>
              <input v-model="form.projectUrl" class="admin-input" :placeholder="t('admin.placeholders.projectUrl')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.pricingVisibility') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectPricing') }}</p>
              <select v-model="form.pricing.visibility" class="admin-input">
                <option value="public">{{ t('admin.pricing.public') }}</option>
                <option value="private">{{ t('admin.pricing.private') }}</option>
                <option value="on-request">{{ t('admin.pricing.onRequest') }}</option>
              </select>
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.currency') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectPricing') }}</p>
              <input v-model="form.pricing.currency" class="admin-input" :placeholder="t('admin.placeholders.currency')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.priceMin') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectPricing') }}</p>
              <input v-model="form.pricing.min" class="admin-input" type="number" min="0" :placeholder="t('admin.placeholders.priceMin')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.priceMax') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectPricing') }}</p>
              <input v-model="form.pricing.max" class="admin-input" type="number" min="0" :placeholder="t('admin.placeholders.priceMax')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.durationWeeks') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectTimeline') }}</p>
              <input v-model="form.timeline.durationWeeks" class="admin-input" type="number" min="0" :placeholder="t('admin.placeholders.durationWeeks')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.pricingNoteEn') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectPricing') }}</p>
              <input v-model="form.pricing.note.en" class="admin-input" :placeholder="t('admin.placeholders.pricingNoteEn')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.pricingNoteFa') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectPricing') }}</p>
              <input v-model="form.pricing.note.fa" class="admin-input" dir="rtl" :placeholder="t('admin.placeholders.pricingNoteFa')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.timelineNoteEn') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectTimeline') }}</p>
              <input v-model="form.timeline.note.en" class="admin-input" :placeholder="t('admin.placeholders.timelineNoteEn')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.timelineNoteFa') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.projectTimeline') }}</p>
              <input v-model="form.timeline.note.fa" class="admin-input" dir="rtl" :placeholder="t('admin.placeholders.timelineNoteFa')">
            </label>
          </div>
        </div>

        <div class="flex flex-col gap-3 rounded-2xl border border-border bg-background p-4 sm:flex-row sm:items-center sm:justify-between">
          <label class="inline-flex items-start gap-3 text-sm font-medium">
            <input v-model="form.featured" type="checkbox" class="mt-1 h-4 w-4 accent-primary">
            <span>
              {{ t('admin.fields.featured') }}
              <span class="mt-1 block text-xs font-normal text-muted">{{ t('admin.hints.projectFeatured') }}</span>
            </span>
          </label>
          <div class="flex flex-wrap gap-2">
            <button class="sazan-button-secondary" type="button" @click="newProject">{{ t('admin.actions.cancel') }}</button>
            <button class="sazan-button-primary" type="submit" :disabled="isSaving">
              {{ isSaving ? t('admin.states.saving') : t('admin.actions.save') }}
            </button>
          </div>
        </div>

        <p v-if="successMessage" class="admin-alert admin-alert-success">{{ successMessage }}</p>
        <p v-if="errorMessage" class="admin-alert admin-alert-error">{{ errorMessage }}</p>
      </form>
    </section>
  </div>
</template>
