<template>
  <div class="collab-card">
    <div class="avatar-box" aria-hidden="true">
      <img
        :src="avatarUrl || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(name) + '&background=005792&color=fff'"
        :alt="name"
        class="avatar-img"
      />
    </div>

    <div class="collab-main">
      <div class="collab-info">
        <h3 class="collab-name">{{ name }}</h3>
        <p class="collab-email">{{ email }}</p>
      </div>

      <div class="role-row">
        <template v-if="canManageRoles && !isOwnerCard && !isSelf && memberId">
          <label :for="`collab-role-${memberId}`" class="sr-only">Rôle</label>
          <select
            :id="`collab-role-${memberId}`"
            class="role-select"
            :value="role"
            :disabled="isUpdatingRole"
            @change="onRoleSelect"
          >
            <option value="editor">Collaborateur</option>
            <option value="viewer">Lecteur</option>
            <option value="admin">Administrateur</option>
          </select>
        </template>
        <span v-else class="role-badge" :class="{ 'is-owner': isOwnerCard || role === 'owner' }">
          {{ displayRoleLabel }}
        </span>
      </div>
    </div>

    <button
      v-if="canDelete && !isOwnerCard && !isSelf && typeLabel !== 'Entreprise'"
      type="button"
      class="remove-btn"
      aria-label="Retirer ce collaborateur"
      @click="emit('delete', email)"
    >
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.9" stroke="currentColor" class="remove-svg">
        <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
      </svg>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { CollaboratorRole, UserRole } from '../../stores/authStore';

const props = withDefaults(
  defineProps<{
    name: string;
    avatarUrl?: string;
    email: string;
    typeLabel?: string;
    memberId?: string;
    role?: UserRole;
    isOwnerCard?: boolean;
    canManageRoles?: boolean;
    isSelf?: boolean;
    isUpdatingRole?: boolean;
    canDelete?: boolean;
  }>(),
  {
    avatarUrl: '',
    typeLabel: 'Collaborateur',
    memberId: '',
    role: 'editor',
    isOwnerCard: false,
    canManageRoles: false,
    isSelf: false,
    isUpdatingRole: false,
    canDelete: false,
  }
);

const emit = defineEmits<{
  (e: 'delete', email: string): void;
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
  if (props.isOwnerCard || props.role === 'owner' || props.typeLabel === 'Entreprise') {
    return 'Propriétaire · Admin';
  }
  if (props.role === 'admin') return 'Administrateur';
  if (props.role === 'viewer') return 'Lecteur';
  return 'Collaborateur';
});
</script>

<style scoped>
.collab-card {
  width: 100%;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 0.9rem 1rem;
  display: flex;
  align-items: center;
  gap: 0.8rem;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}

.avatar-box {
  flex-shrink: 0;
}

.avatar-img {
  width: 48px;
  height: 48px;
  border-radius: 999px;
  object-fit: cover;
}

.collab-main {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.collab-info {
  min-width: 0;
}

.collab-name {
  margin: 0;
  font-size: 0.94rem;
  font-weight: 700;
  color: var(--brand-dark, #002945);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.collab-email {
  margin: 0.1rem 0 0;
  font-size: 0.78rem;
  color: #64748b;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.role-row {
  display: flex;
  align-items: center;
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

.role-badge {
  display: inline-flex;
  align-items: center;
  padding: 0.22rem 0.6rem;
  border-radius: 999px;
  background: #f1f5f9;
  color: #475569;
  font-size: 0.75rem;
  font-weight: 700;
}

.role-badge.is-owner {
  background: #eff6ff;
  color: var(--brand-primary, #005792);
}

.remove-btn {
  width: 44px;
  height: 44px;
  padding: 0;
  border-radius: 12px;
  border: 1px solid #fecaca;
  background: #fef2f2;
  color: #ef4444;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
}

.remove-svg {
  width: 19px;
  height: 19px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
}
</style>
