<template>
  <section class="settings-mobile">
    <form id="profile-settings-form" class="settings-card" @submit.prevent="editProfile">
      <div class="card-header">
        <h3 class="card-title">Paramètres généraux</h3>
        <span class="card-subtitle">Informations de votre compte DocSira</span>
      </div>

      <div class="single-col-fields">
        <BaseInput
          label="Nom d'utilisateur"
          v-model="user.username"
        />

        <BaseInput
          label="Email"
          type="email"
          v-model="user.email"
        />

        <BaseInput
          label="Type de compte"
          v-model="user.account_type"
          disabled
        />

        <BaseInput
          label="Nom du responsable"
          v-model="user.last_name"
        />

        <BaseInput
          label="Prénoms du responsable"
          v-model="user.first_name"
        />
      </div>

      <div class="form-footer-inline">
        <button
          type="submit"
          class="btn-primary-full"
          :disabled="authStore.isLoading || !isOnline"
        >
          {{ authStore.isLoading ? 'Enregistrement...' : 'Enregistrer le profil' }}
        </button>
      </div>
    </form>

    <form class="settings-card" @submit.prevent="handleChangePassword">
      <div
        v-if="user.account_type === 'collaborator' && !user.has_changed_password"
        class="attention-banner"
      >
        <span>Pensez à changer votre mot de passe si vous avez été invité !</span>
      </div>

      <div class="card-header">
        <h3 class="card-title">Sécurité du compte</h3>
        <span class="card-subtitle">Modifiez votre mot de passe d'accès</span>
      </div>

      <div v-if="changePassword" class="single-col-fields">
        <BaseInput
          label="Mot de passe actuel"
          placeholder="Entrez votre mot de passe actuel"
          type="password"
          autocomplete="current-password"
          :showPasswordToggle="true"
          v-model="passwordForm.old_password"
          :errorMessage="errors.old_password"
        />

        <BaseInput
          label="Nouveau mot de passe"
          placeholder="Au moins 8 caractères"
          type="password"
          autocomplete="new-password"
          :showPasswordToggle="true"
          v-model="passwordForm.new_password"
          :errorMessage="errors.new_password"
        />

        <BaseInput
          label="Confirmer le nouveau mot de passe"
          placeholder="Confirmez le nouveau mot de passe"
          type="password"
          autocomplete="new-password"
          :showPasswordToggle="true"
          v-model="passwordForm.confirm_password"
          :errorMessage="errors.confirm_password"
        />
      </div>

      <p v-if="errorMessage" class="feedback error">{{ errorMessage }}</p>
      <p v-if="successMessage" class="feedback success">{{ successMessage }}</p>

      <div class="security-actions">
        <button
          v-if="!changePassword"
          type="button"
          class="btn-outline-full"
          :disabled="isDisabled || !isOnline"
          @click="togglePasswordForm"
        >
          Changer mon mot de passe
        </button>

        <template v-else>
          <div class="two-btn-row">
            <button
              type="button"
              class="btn-outline-full"
              :disabled="isDisabled"
              @click="togglePasswordForm"
            >
              Annuler
            </button>
            <button
              type="submit"
              class="btn-primary-full"
              :disabled="isDisabled || !isOnline"
            >
              {{ isDisabled ? 'Enregistrement...' : 'Enregistrer' }}
            </button>
          </div>
        </template>
      </div>
    </form>

    <!-- Barre Enregistrer collée en bas d'écran lors de la modification d'un champ -->
    <Transition name="sticky-bar">
      <div v-if="isProfileDirty && !changePassword" class="sticky-save-bar">
        <button
          type="submit"
          form="profile-settings-form"
          class="btn-primary-full"
          :disabled="authStore.isLoading || !isOnline"
        >
          {{ authStore.isLoading ? 'Enregistrement...' : 'Enregistrer les modifications' }}
        </button>
      </div>
    </Transition>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useAuthStore } from '../../../stores/authStore';
import { useConfigureMobileHeader } from '../../../composables/useMobileHeader';
import { useNetworkStatus } from '../../../services/network';
import BaseInput from '../../BaseInput/BaseInput.vue';

const emit = defineEmits<{
  (e: 'update'): void;
}>();

const authStore = useAuthStore();
const { isOnline } = useNetworkStatus();

useConfigureMobileHeader(() => ({
  title: 'Paramètres',
  showBack: true,
  backTo: '/dashboard',
}));

const user = computed({
  get: () => authStore.user,
  set: (value) => {
    authStore.user = value;
  },
});

const savedSnapshot = ref({
  username: '',
  email: '',
  first_name: '',
  last_name: '',
});

function syncSnapshot() {
  savedSnapshot.value = {
    username: authStore.user?.username || '',
    email: authStore.user?.email || '',
    first_name: authStore.user?.first_name || '',
    last_name: authStore.user?.last_name || '',
  };
}

const isProfileDirty = computed(() => {
  const u = authStore.user;
  return (
    (u?.username || '') !== savedSnapshot.value.username ||
    (u?.email || '') !== savedSnapshot.value.email ||
    (u?.first_name || '') !== savedSnapshot.value.first_name ||
    (u?.last_name || '') !== savedSnapshot.value.last_name
  );
});

const passwordForm = reactive({
  old_password: '',
  new_password: '',
  confirm_password: '',
});

const errors = reactive({
  old_password: '',
  new_password: '',
  confirm_password: '',
});

const isDisabled = ref(false);
const changePassword = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

async function editProfile() {
  if (!isOnline.value) return;
  try {
    isDisabled.value = true;
    await authStore.editProfile({ ...authStore.user, ...user.value });
    syncSnapshot();
    emit('update');
  } catch (error) {
    console.error(error);
  } finally {
    isDisabled.value = false;
  }
}

function resetPasswordForm() {
  passwordForm.old_password = '';
  passwordForm.new_password = '';
  passwordForm.confirm_password = '';
  errors.old_password = '';
  errors.new_password = '';
  errors.confirm_password = '';
  errorMessage.value = '';
  successMessage.value = '';
}

function togglePasswordForm() {
  changePassword.value = !changePassword.value;
  resetPasswordForm();
}

function validatePasswordForm(): boolean {
  errors.old_password = '';
  errors.new_password = '';
  errors.confirm_password = '';
  errorMessage.value = '';

  let isValid = true;
  if (!passwordForm.old_password) {
    errors.old_password = 'Le mot de passe actuel est requis.';
    isValid = false;
  }
  if (!passwordForm.new_password) {
    errors.new_password = 'Le nouveau mot de passe est requis.';
    isValid = false;
  } else if (passwordForm.new_password.length < 8) {
    errors.new_password = 'Le mot de passe doit contenir au moins 8 caractères.';
    isValid = false;
  } else if (passwordForm.new_password === passwordForm.old_password) {
    errors.new_password = "Le nouveau mot de passe doit être différent de l'ancien.";
    isValid = false;
  }
  if (!passwordForm.confirm_password) {
    errors.confirm_password = 'Veuillez confirmer le nouveau mot de passe.';
    isValid = false;
  } else if (passwordForm.new_password !== passwordForm.confirm_password) {
    errors.confirm_password = 'Les mots de passe ne correspondent pas.';
    isValid = false;
  }
  return isValid;
}

async function handleChangePassword() {
  successMessage.value = '';
  errorMessage.value = '';
  if (!validatePasswordForm()) return;

  try {
    isDisabled.value = true;
    const passwordChanged = await authStore.ChangePassword({
      old_password: passwordForm.old_password,
      new_password: passwordForm.new_password,
      confirm_password: passwordForm.confirm_password,
    });

    if (!passwordChanged) {
      errorMessage.value = authStore.message.errorMessage;
      return;
    }

    resetPasswordForm();
    successMessage.value = 'Mot de passe modifié avec succès.';
    changePassword.value = false;
    emit('update');
  } catch (error: any) {
    console.error(error);
    errorMessage.value =
      error?.response?.data?.message ||
      'Une erreur est survenue lors du changement de mot de passe.';
  } finally {
    isDisabled.value = false;
  }
}

onMounted(async () => {
  await authStore.fetchUserProfile();
  syncSnapshot();
});
</script>

<style scoped>
.settings-mobile {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  padding: 0.9rem 0.85rem 3.5rem;
  background: var(--bg-app, #f4f6fa);
  flex: 1;
}

.settings-card {
  width: 100%;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 16px;
  padding: 1.05rem;
  display: flex;
  flex-direction: column;
  gap: 0.95rem;
  box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
}

.card-header {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.card-title {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: var(--brand-dark, #002945);
}

.card-subtitle {
  font-size: 0.78rem;
  color: #64748b;
}

.single-col-fields {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  width: 100%;
}

.form-footer-inline,
.security-actions {
  width: 100%;
}

.two-btn-row {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 0.6rem;
}

.btn-primary-full,
.btn-outline-full {
  width: 100%;
  min-height: 48px;
  padding: 0.65rem 1rem;
  border-radius: 12px;
  font-size: 0.92rem;
  font-weight: 700;
  cursor: pointer;
}

.btn-primary-full {
  border: none;
  background: var(--brand-primary, #005792);
  color: #ffffff;
}

.btn-outline-full {
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: var(--brand-dark, #002945);
}

.btn-primary-full:disabled,
.btn-outline-full:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.attention-banner {
  border-radius: 12px;
  padding: 0.75rem 0.9rem;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  font-size: 0.82rem;
  font-weight: 600;
}

.feedback {
  margin: 0;
  padding: 0.65rem 0.85rem;
  border-radius: 10px;
  font-size: 0.84rem;
  font-weight: 600;
}

.feedback.error {
  background: #fef2f2;
  color: #dc2626;
}

.feedback.success {
  background: #ecfdf5;
  color: #059669;
}

.sticky-save-bar {
  position: fixed;
  left: 14px;
  right: 14px;
  bottom: calc(84px + env(safe-area-inset-bottom, 0px));
  z-index: 68;
  max-width: 440px;
  margin: 0 auto;
  padding: 0.65rem 0.85rem;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(8px);
  border: 1px solid #e2e8f0;
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.1);
}

.sticky-bar-enter-active,
.sticky-bar-leave-active {
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.sticky-bar-enter-from,
.sticky-bar-leave-to {
  transform: translateY(100%);
  opacity: 0;
}
</style>
