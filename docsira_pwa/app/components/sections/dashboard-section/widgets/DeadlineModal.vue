<template>
  <Teleport to="body">
    <div v-if="isOpen" class="modal-backdrop" @click.self="emit('close')">
      <div class="modal-card" role="dialog" aria-modal="true" :aria-label="isEditing ? 'Modifier la deadline' : 'Fixer une deadline'">
        <header class="modal-header">
          <h4 class="modal-title">
            {{ isEditing ? 'Modifier la deadline' : 'Fixer une deadline' }}
          </h4>
          <button type="button" class="close-btn" aria-label="Fermer" @click="emit('close')">
            ✕
          </button>
        </header>

        <form class="modal-form" @submit.prevent="submitForm">
          <div class="field-group">
            <label class="field-label" for="deadline-title">Titre de l'échéance *</label>
            <input
              id="deadline-title"
              v-model="form.title"
              type="text"
              required
              maxlength="200"
              placeholder="Ex : Dépôt des conclusions au greffe"
              class="field-input"
            />
          </div>

          <div class="two-cols">
            <div class="field-group">
              <label class="field-label" for="deadline-date">Date *</label>
              <input
                id="deadline-date"
                v-model="form.due_date"
                type="date"
                required
                class="field-input"
              />
            </div>

            <div class="field-group">
              <label class="field-label" for="deadline-time">Heure (optionnel)</label>
              <input
                id="deadline-time"
                v-model="form.due_time"
                type="time"
                class="field-input"
              />
            </div>
          </div>

          <div class="two-cols">
            <div class="field-group">
              <label class="field-label" for="deadline-priority">Priorité</label>
              <select id="deadline-priority" v-model="form.priority" class="field-input">
                <option value="BASSE">Basse</option>
                <option value="NORMALE">Normale</option>
                <option value="HAUTE">Haute</option>
                <option value="URGENTE">Urgente</option>
              </select>
            </div>

            <div class="field-group">
              <label class="field-label" for="deadline-affair">Dossier lié (optionnel)</label>
              <select id="deadline-affair" v-model="form.affair_id" class="field-input">
                <option value="">Aucun dossier</option>
                <option v-for="d in dossiers" :key="d.id" :value="d.id">
                  {{ d.reference_affair }} — {{ d.title }}
                </option>
              </select>
            </div>
          </div>

          <div class="field-group">
            <label class="field-label" for="deadline-desc">Notes (optionnel)</label>
            <textarea
              id="deadline-desc"
              v-model="form.description"
              rows="3"
              placeholder="Précisions ou pièces à préparer avant cette date..."
              class="field-input field-textarea"
            ></textarea>
          </div>

          <p v-if="localError || errorMessage" class="form-error">
            {{ localError || errorMessage }}
          </p>

          <div class="modal-actions">
            <button type="button" class="btn-cancel" @click="emit('close')">
              Annuler
            </button>
            <button type="submit" class="btn-save" :disabled="isSaving">
              {{ isSaving ? 'Enregistrement...' : isEditing ? 'Mettre à jour' : 'Enregistrer' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import type { Dossier } from '../../../../stores/dossierStore';
import type {
  DashboardDeadline,
  DeadlinePayload,
  DeadlinePriority,
} from '../../../../stores/dashboardStore';

const props = withDefaults(
  defineProps<{
    isOpen: boolean;
    initialDate: string;
    deadline?: DashboardDeadline | null;
    dossiers: Dossier[];
    isSaving?: boolean;
    errorMessage?: string | null;
  }>(),
  {
    deadline: null,
    isSaving: false,
    errorMessage: null,
  },
);

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'save', payload: DeadlinePayload): void;
}>();

const isEditing = computed(() => Boolean(props.deadline));
const localError = ref('');

const form = reactive<{
  title: string;
  due_date: string;
  due_time: string;
  priority: DeadlinePriority;
  affair_id: string;
  description: string;
}>({
  title: '',
  due_date: props.initialDate,
  due_time: '',
  priority: 'NORMALE',
  affair_id: '',
  description: '',
});

watch(
  () => [props.isOpen, props.deadline, props.initialDate],
  () => {
    localError.value = '';
    if (props.deadline) {
      form.title = props.deadline.title;
      form.due_date = props.deadline.due_date;
      form.due_time = props.deadline.due_time ? props.deadline.due_time.slice(0, 5) : '';
      form.priority = props.deadline.priority;
      form.affair_id = props.deadline.affair_id || '';
      form.description = props.deadline.description || '';
    } else {
      form.title = '';
      form.due_date = props.initialDate;
      form.due_time = '';
      form.priority = 'NORMALE';
      form.affair_id = '';
      form.description = '';
    }
  },
  { immediate: true },
);

function submitForm() {
  localError.value = '';
  const trimmed = form.title.trim();
  if (!trimmed) {
    localError.value = 'Veuillez saisir un titre.';
    return;
  }
  if (!form.due_date) {
    localError.value = 'Veuillez sélectionner une date.';
    return;
  }

  emit('save', {
    title: trimmed,
    due_date: form.due_date,
    due_time: form.due_time || null,
    priority: form.priority,
    affair_id: form.affair_id || null,
    description: form.description.trim(),
  });
}
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1200;
  background: rgba(15, 23, 42, 0.45);
  backdrop-filter: blur(3px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

.modal-card {
  width: 100%;
  max-width: 470px;
  max-height: 92dvh;
  overflow-y: auto;
  background: #ffffff;
  border-radius: 18px;
  border: 1px solid #e2e8f0;
  padding: 1.35rem 1.45rem;
  box-shadow: 0 24px 48px rgba(15, 23, 42, 0.2);
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.modal-title {
  margin: 0;
  font-size: 1.08rem;
  font-weight: 700;
  color: var(--blues-color, #002945);
  text-align: left;
}

.close-btn {
  width: 30px;
  height: 30px;
  padding: 0;
  border-radius: 8px;
  border: 1px solid #e2e8f0;
  background: #f8fafc;
  color: #475569;
  font-size: 0.85rem;
  cursor: pointer;
}

.close-btn:hover {
  background: #eef2f7;
  color: #0f172a;
}

.modal-form {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.two-cols {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
}

.field-group {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.field-label {
  font-size: 0.78rem;
  font-weight: 600;
  color: #334155;
}

.field-input {
  width: 100%;
  padding: 0.52rem 0.7rem;
  border-radius: 9px;
  border: 1px solid #cbd5e1;
  background: #f8fafc;
  color: #0f172a;
  font-size: 0.84rem;
  outline: none;
}

.field-input:focus {
  border-color: var(--primary-color, #005792);
  background: #ffffff;
}

.field-textarea {
  resize: vertical;
  min-height: 70px;
}

.form-error {
  margin: 0;
  font-size: 0.78rem;
  color: #dc2626;
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.6rem;
  margin-top: 0.25rem;
}

.btn-cancel {
  padding: 0.55rem 0.95rem;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-save {
  padding: 0.55rem 1.1rem;
  border-radius: 10px;
  border: none;
  background: var(--primary-color, #005792);
  color: #ffffff;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}

.btn-save:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

@media (max-width: 640px) {
  .modal-backdrop {
    padding: 0.65rem;
  }

  .modal-card {
    padding: 1.1rem;
  }

  .field-input {
    font-size: 16px;
  }
}

@media (max-width: 520px) {
  .two-cols {
    grid-template-columns: 1fr;
  }
}
</style>

