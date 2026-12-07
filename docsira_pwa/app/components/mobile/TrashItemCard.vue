<template>
  <article class="trash-item-card" @click="emit('view')">
    <header class="card-head">
      <span class="type-badge" :class="`is-${kind}`">
        <svg
          v-if="kind === 'dossier'"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke-width="1.9"
          stroke="currentColor"
          class="type-icon"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 12.75V12A2.25 2.25 0 0 1 4.5 9.75h15A2.25 2.25 0 0 1 21.75 12v.75m-8.69-6.44-2.12-2.12a1.5 1.5 0 0 0-1.061-.44H4.5A2.25 2.25 0 0 0 2.25 6v12a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9a2.25 2.25 0 0 0-2.25-2.25h-5.379a1.5 1.5 0 0 1-1.06-.44Z" />
        </svg>
        <svg
          v-else-if="kind === 'document'"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke-width="1.9"
          stroke="currentColor"
          class="type-icon"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
        </svg>
        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          stroke-width="1.9"
          stroke="currentColor"
          class="type-icon"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
        </svg>
        <span>{{ kindLabel }}</span>
      </span>

      <span class="deleted-date">{{ deletedAtLabel }}</span>
    </header>

    <div class="card-body">
      <h3 class="item-title">{{ title }}</h3>
      <p class="item-subtitle">{{ subtitle }}</p>
    </div>

    <footer class="card-footer" @click.stop>
      <button
        v-if="canRestore"
        type="button"
        class="btn-restore"
        :disabled="!isOnline"
        @click="emit('restore')"
      >
        Restaurer
      </button>
      <button
        v-if="canDelete"
        type="button"
        class="btn-delete"
        :disabled="!isOnline"
        @click="emit('delete')"
      >
        Supprimer
      </button>
    </footer>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue';

export type TrashCardKind = 'dossier' | 'document' | 'client';

const props = withDefaults(
  defineProps<{
    kind: TrashCardKind;
    title: string;
    subtitle: string;
    deletedAtLabel: string;
    canRestore?: boolean;
    canDelete?: boolean;
    isOnline?: boolean;
  }>(),
  {
    canRestore: true,
    canDelete: false,
    isOnline: true,
  }
);

const emit = defineEmits<{
  (e: 'view'): void;
  (e: 'restore'): void;
  (e: 'delete'): void;
}>();

const kindLabel = computed(() => {
  if (props.kind === 'dossier') return 'Dossier';
  if (props.kind === 'document') return 'Document';
  return 'Client';
});
</script>

<style scoped>
.trash-item-card {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 0.95rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
  cursor: pointer;
  transition: transform 0.15s ease;
}

.trash-item-card:active {
  transform: scale(0.985);
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.type-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.24rem 0.6rem;
  border-radius: 999px;
}

.type-badge.is-dossier {
  background: rgba(0, 87, 146, 0.1);
  color: #005792;
}

.type-badge.is-document {
  background: rgba(245, 158, 11, 0.14);
  color: #b45309;
}

.type-badge.is-client {
  background: rgba(99, 102, 241, 0.12);
  color: #4f46e5;
}

.type-icon {
  width: 14px;
  height: 14px;
}

.deleted-date {
  font-size: 0.74rem;
  font-weight: 500;
  color: #64748b;
}

.card-body {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.item-title {
  margin: 0;
  font-size: 0.96rem;
  font-weight: 700;
  color: var(--brand-dark, #002945);
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.item-subtitle {
  margin: 0;
  font-size: 0.8rem;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.card-footer {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding-top: 0.45rem;
  border-top: 1px solid #f1f5f9;
}

.btn-restore,
.btn-delete {
  flex: 1;
  min-height: 44px;
  padding: 0.5rem 0.75rem;
  border-radius: 12px;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.14s ease, opacity 0.15s ease;
}

.btn-restore:active,
.btn-delete:active {
  transform: scale(0.98);
}

.btn-restore {
  border: none;
  background: var(--brand-primary, #005792);
  color: #ffffff;
}

.btn-delete {
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: #ef4444;
}

.btn-restore:disabled,
.btn-delete:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>

