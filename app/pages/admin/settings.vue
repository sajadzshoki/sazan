<script setup lang="ts">
import type { PublicContactSettings, SiteSettings } from '~~/types';

defineI18nRoute(false);
definePageMeta({ layout: 'admin' });

type SettingsForm = PublicContactSettings;

const { t } = useI18n();
const { formatDate } = useAdminHelpers();

const { data, pending, error, refresh } = await useFetch<{ settings: SiteSettings }>('/api/admin/settings');
const { data: mediaStatus } = await useFetch('/api/admin/media/status');

const isSaving = ref(false);
const successMessage = ref('');
const errorMessage = ref('');

const blankForm = (): SettingsForm => ({
  email: '',
  phone: '',
  whatsapp: '',
  telegram: '',
  social: {
    linkedin: '',
    behance: '',
    dribbble: ''
  }
});

const form = reactive<SettingsForm>(blankForm());

watch(data, (value) => {
  if (!value?.settings?.contact) {
    return;
  }

  Object.assign(form, {
    email: value.settings.contact.email || '',
    phone: value.settings.contact.phone || '',
    whatsapp: value.settings.contact.whatsapp || '',
    telegram: value.settings.contact.telegram || '',
    social: {
      linkedin: value.settings.contact.social?.linkedin || '',
      behance: value.settings.contact.social?.behance || '',
      dribbble: value.settings.contact.social?.dribbble || ''
    }
  });
}, { immediate: true });

const saveSettings = async () => {
  isSaving.value = true;
  successMessage.value = '';
  errorMessage.value = '';

  try {
    await $fetch('/api/admin/settings', {
      method: 'PUT',
      body: form
    });
    await refresh();
    successMessage.value = t('admin.states.saved');
  } catch {
    errorMessage.value = t('admin.states.saveError');
  } finally {
    isSaving.value = false;
  }
};

useHead({ title: () => t('admin.nav.settings') });
</script>

<template>
  <div class="grid gap-6">
    <section class="admin-card p-5">
      <div class="mb-5 border-b border-border pb-5">
        <h2 class="text-xl font-black">{{ t('admin.settings.title') }}</h2>
        <p class="mt-1 text-sm text-muted">{{ t('admin.settings.description') }}</p>
      </div>

      <p class="admin-page-note mb-6">{{ t('admin.settings.whereUsed') }}</p>

      <div v-if="pending" class="admin-empty">{{ t('admin.states.loading') }}</div>
      <div v-else-if="error" class="admin-empty text-primary">{{ t('admin.states.loadError') }}</div>

      <form v-else class="grid gap-6" @submit.prevent="saveSettings">
        <div class="admin-section-box">
          <h3>{{ t('admin.settings.contactSection') }}</h3>
          <div class="admin-form-grid mt-4">
            <label class="admin-field">
              <span>{{ t('admin.fields.email') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.settingsEmail') }}</p>
              <input v-model="form.email" class="admin-input" type="email" required :placeholder="t('admin.placeholders.settingsEmail')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.phone') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.settingsPhone') }}</p>
              <input v-model="form.phone" class="admin-input" :placeholder="t('admin.placeholders.settingsPhone')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.whatsapp') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.settingsWhatsapp') }}</p>
              <input v-model="form.whatsapp" class="admin-input" :placeholder="t('admin.placeholders.settingsWhatsapp')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.telegram') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.settingsTelegram') }}</p>
              <input v-model="form.telegram" class="admin-input" :placeholder="t('admin.placeholders.settingsTelegram')">
            </label>
          </div>
        </div>

        <div class="admin-section-box">
          <h3>{{ t('admin.settings.socialSection') }}</h3>
          <div class="admin-form-grid mt-4">
            <label class="admin-field">
              <span>{{ t('admin.fields.linkedin') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.settingsSocial') }}</p>
              <input v-model="form.social.linkedin" class="admin-input" :placeholder="t('admin.placeholders.settingsLinkedin')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.behance') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.settingsSocial') }}</p>
              <input v-model="form.social.behance" class="admin-input" :placeholder="t('admin.placeholders.settingsBehance')">
            </label>
            <label class="admin-field">
              <span>{{ t('admin.fields.dribbble') }}</span>
              <p class="admin-field-hint">{{ t('admin.hints.settingsSocial') }}</p>
              <input v-model="form.social.dribbble" class="admin-input" :placeholder="t('admin.placeholders.settingsDribbble')">
            </label>
          </div>
        </div>

        <div class="flex flex-wrap justify-end gap-2">
          <button class="sazan-button-secondary" type="button" @click="refresh()">{{ t('admin.actions.reset') }}</button>
          <button class="sazan-button-primary" type="submit" :disabled="isSaving">{{ isSaving ? t('admin.states.saving') : t('admin.actions.save') }}</button>
        </div>

        <p v-if="successMessage" class="admin-alert admin-alert-success">{{ successMessage }}</p>
        <p v-if="errorMessage" class="admin-alert admin-alert-error">{{ errorMessage }}</p>
      </form>
    </section>

    <section class="admin-card p-5">
      <h2 class="text-xl font-black">{{ t('admin.settings.publicPreview') }}</h2>
      <p class="mt-1 text-sm text-muted">{{ t('admin.settings.previewHint') }}</p>
      <dl class="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div class="admin-detail-box">
          <dt>{{ t('admin.fields.email') }}</dt>
          <dd>{{ form.email || '—' }}</dd>
        </div>
        <div class="admin-detail-box">
          <dt>{{ t('admin.fields.phone') }}</dt>
          <dd>{{ form.phone || '—' }}</dd>
        </div>
        <div class="admin-detail-box">
          <dt>{{ t('admin.fields.whatsapp') }}</dt>
          <dd>{{ form.whatsapp || '—' }}</dd>
        </div>
        <div class="admin-detail-box">
          <dt>{{ t('admin.fields.telegram') }}</dt>
          <dd>{{ form.telegram || '—' }}</dd>
        </div>
        <div class="admin-detail-box sm:col-span-2">
          <dt>{{ t('admin.fields.social') }}</dt>
          <dd class="break-words">{{ [form.social.linkedin, form.social.behance, form.social.dribbble].filter(Boolean).join(' · ') || '—' }}</dd>
        </div>
      </dl>
    </section>

    <section class="admin-card p-5">
      <h2 class="text-xl font-black">{{ t('admin.settings.storage') }}</h2>
      <p class="mt-1 text-sm text-muted">{{ t('admin.settings.storageNote') }}</p>
      <dl class="mt-4 grid gap-3 text-sm sm:grid-cols-3">
        <div class="admin-detail-box">
          <dt>{{ t('admin.dashboard.mediaProvider') }}</dt>
          <dd>{{ mediaStatus?.provider || '—' }}</dd>
        </div>
        <div class="admin-detail-box">
          <dt>{{ t('admin.dashboard.minio') }}</dt>
          <dd>{{ mediaStatus?.minio?.configured ? t('admin.states.configured') : t('admin.states.notConfigured') }}</dd>
        </div>
        <div class="admin-detail-box">
          <dt>{{ t('admin.fields.updatedAt') }}</dt>
          <dd>{{ formatDate(data?.settings.updatedAt) }}</dd>
        </div>
      </dl>
    </section>
  </div>
</template>
