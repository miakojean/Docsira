<template>
  <article class="customer-card" @click="$emit('folders', client)">
    <div class="avatar-circle" aria-hidden="true">
      <span>{{ clientInitials }}</span>
    </div>

    <div class="client-info">
      <div class="top-row">
        <h3 class="client-name" :title="client.nom_complet">{{ client.nom_complet }}</h3>
      </div>

      <div class="meta-row">
        <span class="client-ref">{{ client.reference_client || 'SANS RÉF.' }}</span>
        <span class="meta-dot">·</span>
        <span class="dossiers-badge">
          {{ activeDossiersCount }} dossier{{ activeDossiersCount > 1 ? 's' : '' }}
        </span>
      </div>

      <p v-if="clientPhone || client.email" class="contact-preview">
        {{ clientPhone || client.email }}
      </p>
    </div>

    <div class="quick-actions" @click.stop>
      <a
        v-if="clientPhone"
        class="action-circle is-call"
        :href="`tel:${clientPhone}`"
        title="Appeler le client"
        aria-label="Appeler le client"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.9" stroke="currentColor" class="action-svg">
          <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 0 1-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" />
        </svg>
      </a>

      <a
        v-if="client.email"
        class="action-circle is-mail"
        :href="`mailto:${client.email}`"
        title="Envoyer un e-mail"
        aria-label="Envoyer un e-mail"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.9" stroke="currentColor" class="action-svg">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
        </svg>
      </a>

      <button
        type="button"
        class="action-circle is-more"
        aria-label="Plus d'actions client"
        @click="isSheetOpen = true"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="action-svg">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 6.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 12.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5ZM12 18.75a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5Z" />
        </svg>
      </button>
    </div>

    <BottomSheet
      :isOpen="isSheetOpen"
      :title="client.nom_complet || 'Client'"
      :subtitle="client.reference_client || ''"
      @close="isSheetOpen = false"
    >
      <div class="sheet-actions">
        <button type="button" class="sheet-btn" @click="trigger('folders')">
          Dossiers du client ({{ activeDossiersCount }})
        </button>
        <button type="button" class="sheet-btn" @click="trigger('view')">
          Voir la fiche complète
        </button>
        <a v-if="clientPhone" class="sheet-btn" :href="`tel:${clientPhone}`" @click="isSheetOpen = false">
          Appeler ({{ clientPhone }})
        </a>
        <a v-if="client.email" class="sheet-btn" :href="`mailto:${client.email}`" @click="isSheetOpen = false">
          Écrire ({{ client.email }})
        </a>
        <button v-if="canEdit" type="button" class="sheet-btn" :disabled="!isOnline" @click="trigger('edit')">
          Modifier
        </button>
        <button v-if="canEdit" type="button" class="sheet-btn" :disabled="!isOnline" @click="toggleArchive">
          {{ client.statut === 'ARCHIVE' ? 'Désarchiver' : 'Archiver' }}
        </button>
        <button v-if="canEdit" type="button" class="sheet-btn is-danger" :disabled="!isOnline" @click="trigger('delete')">
          Supprimer
        </button>
      </div>
    </BottomSheet>
  </article>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import BottomSheet from '../mobile/BottomSheet.vue';

const props = withDefaults(
  defineProps<{
    client: Record<string, any>;
    canEdit?: boolean;
    isOnline?: boolean;
    activeDossiersCount?: number;
  }>(),
  {
    canEdit: true,
    isOnline: true,
    activeDossiersCount: 0,
  }
);

const emit = defineEmits(['view', 'edit', 'share', 'archive', 'unarchive', 'delete', 'folders']);

const isSheetOpen = ref(false);

const clientPhone = computed(() =>
  String(props.client?.telephone_1 || props.client?.telephone || '').trim()
);

const clientInitials = computed(() => {
  const name = String(props.client?.nom_complet || 'CL').trim();
  const parts = name.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return ((parts[0]?.charAt(0) ?? '') + (parts[1]?.charAt(0) ?? '')).toUpperCase() || 'CL';
  }
  return name.slice(0, 2).toUpperCase() || 'CL';
});

function trigger(eventName: 'folders' | 'view' | 'edit' | 'delete') {
  isSheetOpen.value = false;
  emit(eventName, props.client);
}

function toggleArchive() {
  isSheetOpen.value = false;
  if (props.client.statut === 'ARCHIVE') {
    emit('unarchive', props.client);
  } else {
    emit('archive', props.client);
  }
}
</script>

<style scoped>
.customer-card {
  width: 100%;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 0.85rem 0.95rem;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
  cursor: pointer;
  transition: transform 0.15s ease;
}

.customer-card:active {
  transform: scale(0.98);
}

.avatar-circle {
  width: 46px;
  height: 46px;
  border-radius: 999px;
  background: linear-gradient(135deg, #002945 0%, #005792 100%);
  color: #ffffff;
  font-size: 0.85rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.client-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.22rem;
}

.top-row {
  min-width: 0;
}

.client-name {
  margin: 0;
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--brand-dark, #002945);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.meta-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
  font-size: 0.74rem;
}

.client-ref {
  font-weight: 700;
  color: #475569;
}

.meta-dot {
  color: #94a3b8;
}

.dossiers-badge {
  padding: 0.1rem 0.48rem;
  border-radius: 999px;
  background: #eff6ff;
  color: var(--brand-primary, #005792);
  font-weight: 700;
  font-size: 0.7rem;
}

.contact-preview {
  margin: 0;
  font-size: 0.76rem;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.quick-actions {
  display: flex;
  align-items: center;
  gap: 0.3rem;
  flex-shrink: 0;
}

.action-circle {
  width: 44px;
  height: 44px;
  padding: 0;
  border-radius: 12px;
  border: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  cursor: pointer;
}

.action-circle.is-call {
  background: #ecfdf5;
  color: #059669;
}

.action-circle.is-mail {
  background: #eff6ff;
  color: var(--brand-primary, #005792);
}

.action-circle.is-more {
  background: #f8fafc;
  color: #475569;
}

.action-svg {
  width: 19px;
  height: 19px;
}

.sheet-actions {
  display: flex;
  flex-direction: column;
  gap: 0.42rem;
}

.sheet-btn {
  width: 100%;
  min-height: 48px;
  padding: 0.75rem 0.95rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: #ffffff;
  color: #0f172a;
  font-size: 0.9rem;
  font-weight: 600;
  text-decoration: none;
  display: flex;
  align-items: center;
  cursor: pointer;
}

.sheet-btn.is-danger {
  background: #fef2f2;
  border-color: #fecaca;
  color: #dc2626;
}

.sheet-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>
