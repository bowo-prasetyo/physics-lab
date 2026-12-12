<script setup lang="ts">
import LanguageSwitcher from '@/components/LanguageSwitcher.vue'
import LevelSwitcher from '@/components/LevelSwitcher.vue'
import ThemeSwitcher from '@/components/ThemeSwitcher.vue'
import ExperimentNavigation from '@/components/ExperimentNavigation.vue'
import { useLocale } from '@/composables/useLocale'
import { INSTRUMENTS_NAME, instrumentsUrl, QUANTICA_NAME, quanticaUrl, SISTER_APP_NAME, sisterAppUrl } from '@/family'

const { t, locale } = useLocale()
const logo = `${import.meta.env.BASE_URL}physica-logo.svg`
</script>

<template>
  <header class="app-header">
    <div class="container header-inner">
      <RouterLink to="/" class="brand" :aria-label="t('app.brand.homeLabel')">
        <img :src="logo" alt="Physica" width="148" height="40" />
      </RouterLink>
      <nav class="header-tools" :aria-label="t('app.navigation.main')">
        <RouterLink class="learning-link" to="/learning">{{ t('app.navigation.learning') }}</RouterLink>
        <RouterLink class="teacher-link" to="/teachers">{{ t('app.navigation.forTeachers') }}</RouterLink>
        <LevelSwitcher />
        <ThemeSwitcher />
        <LanguageSwitcher />
      </nav>
    </div>
  </header>
  <ExperimentNavigation />
  <main>
    <RouterView />
  </main>
  <footer class="app-footer">
    <div class="container muted">
      Physica · {{ t('app.footer.tagline') }} · MIT License
      <span class="sister-apps">
        · {{ t('app.footer.sisters') }}
        <a :href="sisterAppUrl(locale)">{{ t('app.footer.glassQubit').replace('{name}', SISTER_APP_NAME) }}</a>
        ·
        <a :href="quanticaUrl(locale)">{{ t('app.footer.quantica').replace('{name}', QUANTICA_NAME) }}</a>
      </span>
      <span class="instruments">
        ·
        <a :href="instrumentsUrl(locale)">
          <svg class="instruments-mark" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2" /><path d="M12 12 17 6.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" /><circle cx="12" cy="12" r="2" fill="currentColor" /></svg>{{ t('app.footer.instruments').replace('{name}', INSTRUMENTS_NAME) }}</a>
      </span>
    </div>
  </footer>
</template>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: color-mix(in srgb, var(--bg) 88%, transparent);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--border);
}

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 16px;
  min-height: 60px;
  padding-top: 8px;
  padding-bottom: 8px;
}

.brand {
  display: inline-flex;
  align-items: center;
  text-decoration: none;
  flex: 0 0 auto;
}

.brand img {
  display: block;
  width: 148px;
  height: 40px;
}

.header-tools {
  display: flex;
  min-width: 0;
  max-width: 100%;
  align-items: center;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 16px;
}

.learning-link {
  font-size: 0.9rem;
  font-weight: 650;
  text-decoration: none;
}

.teacher-link {
  font-size: 0.9rem;
  font-weight: 650;
  text-decoration: none;
}

.app-footer {
  border-top: 1px solid var(--border);
  padding: 20px 0;
  font-size: 0.85rem;
}

.instruments a { white-space: nowrap; }

.instruments-mark {
  display: inline-block;
  vertical-align: -0.15em;
  margin-right: 0.3em;
}

@media (max-width: 480px) {
  .header-tools { gap: 8px; }
  .teacher-link, .learning-link { font-size: 0.82rem; }
  .brand img { width: 126px; height: auto; }
}
</style>
