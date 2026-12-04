<template>
    <nav class="w-full flex flex-wrap justify-between items-center gap-3">
        <div class="header__nav">
            <h3>{{title}}</h3>
        </div>
        <div class="tools-frame flex flex-wrap items-center justify-end gap-3">
            <slot name="actions"></slot>
            <BaseResearchInput 
                :modelValue="modelValue" 
                :placeholder="resolvedPlaceholder"
                @update:modelValue="$emit('update:modelValue', $event)" 
            />
            <toolsButton v-if="showToolsButton" data-tour="header-add-btn" @handleEvent="$emit('handleEvent')"/>
        </div>
    </nav>
</template>

<script lang="ts">
import { defineComponent, computed } from 'vue';
import BaseResearchInput from '../BaseInput/BaseResearchInput.vue';
import toolsButton from '../buttons/toolsButton.vue';

export default defineComponent({
    name: "headerNav",
    props:{
        title: {
          type: String,
          default: "Mes collaborateurs"
        },
        showToolsButton: {
          type: Boolean,
          default: true
        },
        modelValue: {
          type: String,
          default: ""
        },
        placeholder: {
          type: String,
          default: ""
        }
    },
    components:{
        BaseResearchInput,
        toolsButton
    },
    emits:['handleEvent', 'update:modelValue'],
    setup(props) {
        const resolvedPlaceholder = computed(() => {
            if (props.placeholder) return props.placeholder;
            if (props.title === 'Workspace') return 'Rechercher un dossier...';
            if (props.title === 'Mes clients') return 'Rechercher un client...';
            if (props.title === 'Mes collaborateurs') return 'Rechercher un collaborateur...';
            if (props.title === 'Corbeille') return 'Rechercher dans la corbeille...';
            return 'Rechercher...';
        });

        return {
            resolvedPlaceholder
        };
    }
});
</script>

<style scoped>
.header__nav h3{
    font-size: 1rem;
    font-weight: 500;
    color: var(--primary-color);
}

@media (max-width: 768px) {
  .tools-frame {
    width: 100%;
    justify-content: flex-start;
    gap: 0.5rem;
  }
}
</style>