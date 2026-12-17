<template>
  <section class="hireism-banner">
    <div class="banner-left">
      <h3 class="banner-heading">Bonjour {{ displayName }}</h3>
      <div class="banner-desc">
        <p class="banner-intro">Vous avez :</p>
        <ul class="banner-stats-list">
          <li>
            <strong>{{ completedDossiers }}</strong> dossier{{ completedDossiers > 1 ? 's' : '' }} terminé{{ completedDossiers > 1 ? 's' : '' }}
          </li>
          <li>
            <strong>{{ archivedDossiers }}</strong> dossier{{ archivedDossiers > 1 ? 's' : '' }} archivé{{ archivedDossiers > 1 ? 's' : '' }}
          </li>
        </ul>
      </div>

      <nav class="banner-actions" data-tour="dashboard-cards" aria-label="Liens rapides DocSira">
        <button
          type="button"
          class="btn-white-cta"
          @click="emit('navigate', '/dashboard/affairs')"
        >
          Workspace
        </button>

        <button
          v-if="showMySpace"
          type="button"
          class="btn-glass-link"
          @click="emit('navigate', '/dashboard/mySpace')"
        >
          Mon espace
        </button>

        <button
          type="button"
          class="btn-glass-link"
          @click="emit('navigate', '/dashboard/archives')"
        >
          Archives
        </button>
      </nav>
    </div>

    <div class="banner-right" aria-hidden="true">
      <div class="petal petal-one"></div>
      <div class="petal petal-two"></div>
      <div class="art-frame">
        <img :src="workspaceSvg" alt="" class="art-img" />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import workspaceSvg from '../../../../assets/assets/svg/undraw_shared-workspace_6y9d.svg';

const props = withDefaults(
  defineProps<{
    userName?: string;
    showMySpace?: boolean;
    totalDossiers?: number;
    completedDossiers?: number;
    completedPercentage?: number;
    archivedDossiers?: number;
  }>(),
  {
    userName: '',
    showMySpace: true,
    totalDossiers: 0,
    completedDossiers: 0,
    completedPercentage: 0,
    archivedDossiers: 0,
  },
);

const emit = defineEmits<{
  (e: 'navigate', path: string): void;
}>();

const displayName = computed(() => props.userName?.trim() || 'Collaborateur');
</script>

<style scoped>
.hireism-banner {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  padding: 1.5rem 1.75rem;
  border-radius: 16px;
  background: linear-gradient(125deg, #002945 0%, #005792 54%, #325aaf 100%);
  color: #ffffff;
  overflow: hidden;
  box-shadow: 0 12px 28px rgba(0, 87, 146, 0.24);
}

.banner-left {
  position: relative;
  z-index: 2;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.banner-heading {
  margin: 0;
  font-size: 1.4rem;
  font-weight: 700;
  line-height: 1.25;
  color: #ffffff;
  text-align: left;
}

.banner-desc {
  margin: 0;
  max-width: 500px;
  font-size: 0.84rem;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.banner-intro {
  margin: 0;
}

.banner-stats-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.banner-desc strong {
  color: #ffffff;
  font-weight: 700;
}

.banner-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.55rem;
  margin-top: 0.25rem;
}

.btn-white-cta {
  padding: 0.48rem 1rem;
  border-radius: 8px;
  border: 1px solid #ffffff;
  background: #ffffff;
  color: var(--primary-color, #005792);
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.12);
  transition: transform 0.15s ease, background-color 0.15s ease;
}

.btn-white-cta:hover {
  background: #f8fafc;
  transform: translateY(-1px);
}

.btn-glass-link {
  padding: 0.46rem 0.92rem;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.34);
  background: rgba(255, 255, 255, 0.14);
  color: #ffffff;
  font-size: 0.8rem;
  font-weight: 600;
  cursor: pointer;
  backdrop-filter: blur(4px);
  transition: transform 0.15s ease, background-color 0.15s ease;
}

.btn-glass-link:hover {
  background: rgba(255, 255, 255, 0.24);
  transform: translateY(-1px);
}

.banner-right {
  position: relative;
  z-index: 1;
  width: 175px;
  height: 118px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.petal {
  position: absolute;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
}

.petal-one {
  width: 110px;
  height: 140px;
  right: 12px;
  top: -10px;
  transform: rotate(22deg);
}

.petal-two {
  width: 96px;
  height: 130px;
  right: 54px;
  top: 6px;
  transform: rotate(-18deg);
  background: rgba(147, 197, 253, 0.24);
}

.art-frame {
  position: relative;
  z-index: 2;
  width: 116px;
  height: 116px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.95);
  padding: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.18);
}

.art-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

@media (max-width: 720px) {
  .hireism-banner {
    padding: 1.25rem;
  }

  .banner-right {
    display: none;
  }
}
</style>
