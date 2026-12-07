<template>
  <div class="pending-collab-card">
    <div class="pending-top">
      <span class="status-pill">
        <i class="status-dot"></i>
        <span>Invitation en attente</span>
      </span>

      <button
        v-if="canDelete"
        type="button"
        class="delete-btn"
        aria-label="Supprimer l'invitation"
        @click="$emit('delete', email)"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.8" stroke="currentColor" class="delete-svg">
          <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
        </svg>
      </button>
    </div>

    <div class="pending-email-row">
      <strong class="pending-email">{{ email }}</strong>
    </div>

    <div class="pending-controls">
      <select
        v-if="canManageRoles && memberId"
        class="role-select"
        :value="role"
        :disabled="isUpdatingRole"
        @change="onRoleSelect"
      >
        <option value="editor">Collaborateur</option>
        <option value="viewer">Lecteur</option>
        <option value="admin">Administrateur</option>
      </select>
      <span v-else class="role-plain">{{ displayRoleLabel }}</span>
    </div>

    <div v-if="canManageRoles || canDelete" class="pending-footer">
      <button
        type="button"
        class="btn-copy-link"
        @click="$emit('copyLink', email)"
      >
        Copier le lien d'accès
      </button>
      <button
        type="button"
        class="btn-resend"
        :disabled="isLoading"
        @click="$emit('resend', email)"
      >
        <span v-if="!isLoading">Renvoyer</span>
        <LogoLoader v-else size="xs" :inline="true" />
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import LogoLoader from '../tools/LogoLoader.vue';
import type { CollaboratorRole } from '../../stores/authStore';

const props = withDefaults(
  defineProps<{
    email: string;
    isLoading?: boolean;
    canDelete?: boolean;
    memberId?: string;
    role?: CollaboratorRole;
    canManageRoles?: boolean;
    isUpdatingRole?: boolean;
  }>(),
  {
    isLoading: false,
    canDelete: false,
    memberId: '',
    role: 'editor',
    canManageRoles: false,
    isUpdatingRole: false,
  }
);

const emit = defineEmits<{
  (e: 'resend', email: string): void;
  (e: 'delete', email: string): void;
  (e: 'copyLink', email: string): void;
  (e: 'changeRole', payload: { id: string; role: CollaboratorRole }): void;
}>();

function onRoleSelect(event: Event) {
  const select = event.target as HTMLSelectElement;
  const nextRole = select.value as CollaboratorRole;
  if (props.memberId && nextRole !== props.role) {
    emit('changeRole', { id: props.memberId, role: nextRole });
  }
}

const displayRoleLabel = computed(() => {
  if (props.role === 'admin') return 'Administrateur';
  if (props.role === 'viewer') return 'Lecteur';
  return 'Collaborateur';
});
</script>

<style scoped>
.pending-collab-card {
  width: 100%;
  background: #ffffff;
  border: 1.5px dashed #cbd5e1;
  border-radius: 16px;
  padding: 0.9rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.pending-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  padding: 0.22rem 0.6rem;
  border-radius: 999px;
  background: #fffbeb;
  color: #b45309;
  font-size: 0.72rem;
  font-weight: 700;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #f59e0b;
}

.delete-btn {
  width: 44px;
  height: 44px;
  padding: 0;
  margin: -6px -6px 0 0;
  border: none;
  border-radius: 12px;
  background: #fef2f2;
  color: #ef4444;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.delete-svg {
  width: 19px;
  height: 19px;
}

.pending-email-row {
  min-width: 0;
}

.pending-email {
  font-size: 0.92rem;
  color: var(--brand-dark, #002945);
  word-break: break-word;
}

.role-select {
  width: 100%;
  min-height: 44px;
  padding: 0.45rem 0.75rem;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #0f172a;
  font-size: 16px;
  font-weight: 600;
}

.role-plain {
  font-size: 0.8rem;
  font-weight: 600;
  color: #64748b;
}

.pending-footer {
  display: grid;
  grid-template-columns: 1.3fr 1fr;
  gap: 0.5rem;
  padding-top: 0.35rem;
  border-top: 1px solid #f1f5f9;
}

.btn-copy-link,
.btn-resend {
  min-height: 44px;
  padding: 0.45rem 0.7rem;
  border-radius: 10px;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
}

.btn-copy-link {
  border: 1px solid #bfdbfe;
  background: #eff6ff;
  color: var(--brand-primary, #005792);
}

.btn-resend {
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
}

.btn-resend:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
