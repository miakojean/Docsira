<template>
  <aside class="sidebar" :class="{ 'is-reduced': isReduced }">
    <!-- LOGO -->
    <div class="logo hidden-mobile">
        <!-- Icône affichée lorsque la sidebar est réduite -->

        <!-- Texte affiché lorsque la sidebar est ouverte -->
        <span class="logo-text" v-if="!isReduced">Paramètres</span>

        <!-- Bouton de bascule (toujours visible) -->
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 0 1 1.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.559.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.894.149c-.424.07-.764.383-.929.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 0 1-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.398.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 0 1-.12-1.45l.527-.737c.25-.35.272-.806.108-1.204-.165-.397-.506-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.108-1.204l-.526-.738a1.125 1.125 0 0 1 .12-1.45l.773-.773a1.125 1.125 0 0 1 1.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894Z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
        </svg>
    </div>

    <!-- NAVIGATION -->
    <nav class="nav-menu">
      <button
        class="nav-item"
        :class="{ active: route.path.includes('/Dashboard/index/ ') || route.path === '/dashboard/settings' }"
        @click="router.push('/dashboard/settings')"
      >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
              <path stroke-linecap="round" stroke-linejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 0 1 1.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.559.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.894.149c-.424.07-.764.383-.929.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 0 1-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.398.165-.71.505-.781.929l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 0 1-.12-1.45l.527-.737c.25-.35.272-.806.108-1.204-.165-.397-.506-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.108-1.204l-.526-.738a1.125 1.125 0 0 1 .12-1.45l.773-.773a1.125 1.125 0 0 1 1.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.929l.15-.894Z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
          </svg>
        <span class="nav-label" v-if="!isReduced">Information générales</span>
      </button>

      <button
        class="nav-item"
        data-tour="settings-nav-collaborators"
        :class="{ active: route.path.includes('/collaborators') }"
        @click="router.push('/dashboard/settings/collaborators')"
      >
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6 icon">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
        </svg>
        <span class="nav-label" v-if="!isReduced">Mes collaborateurs</span>
      </button>
    </nav>

    <!--
        <div class="logout">
            <button class="nav-item" @click="goToAuth">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="icon">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
                    </svg>
                    <span class="nav-label" v-if="!isReduced">Déconnexion</span>
            </button>
        </div>
    -->
  </aside>
</template>

<script lang="ts">
import { ref } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '../../stores/authStore';


export default {
  name: 'Sidebar',
  setup() {
    const isReduced = ref(false);
    const router = useRouter();
    const route = useRoute();
    const authStore = useAuthStore();

    const toggleReduce = async() => {
      isReduced.value = !isReduced.value;
    };

    async function goToAuth(){
      await authStore.Logout();
    }

    return {
      isReduced,
      router,
      route,
      toggleReduce,
      goToAuth
    };
  }
}
</script>

<style scoped>
.sidebar {
  --sb-bg: #ffffff;
  --sb-text: #475569;
  --sb-text-active: #ffffff;
  --sb-accent: var(--primary-color, #005792);
  --sb-border: #e2e8f0;
  --sb-hover-bg: #000e2d44;
}

.sidebar {
  position: sticky;
  top: 0;
  bottom: auto;
  left: auto;
  width: 100%;
  height: auto;
  background-color: var(--sb-bg);
  border-top: none;
  border-bottom: 1px solid var(--sb-border);
  display: flex;
  justify-content: flex-start;
  align-items: center;
  padding: 0.5rem 0.75rem;
  z-index: 20;
  flex-shrink: 0;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.04);
}

.nav-menu {
  display: flex;
  width: 100%;
  justify-content: stretch;
  align-items: center;
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
  gap: 0.45rem;
  padding: 0;
  scrollbar-width: none;
}
.nav-menu::-webkit-scrollbar {
  display: none;
}

.nav-item {
  background: #f1f5f9;
  border: none;
  color: #475569;
  cursor: pointer;
  padding: 0.45rem 0.65rem;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  flex: 1;
  gap: 0.45rem;
  width: auto;
  min-height: 40px;
  border-radius: 10px;
  font-size: 0.82rem;
  font-weight: 600;
  transition: all 0.2s ease;
  text-decoration: none;
}
.icon,
.nav-item svg {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  transition: transform 0.2s ease;
}
.nav-item.active {
  background: var(--primary-color, #005792);
  color: #ffffff;
}

.hidden-mobile {
  display: none;
}
.logout span {
  color: #ef4444;
}
.logout .nav-item {
  color: #ef4444;
}

/* --- DESKTOP --- */
@media (min-width: 1024px) {
  .hidden-mobile {
    display: flex;
  }

  .sidebar {
    position: relative;
    top: auto;
    bottom: auto;
    left: auto;
    width: 260px;
    height: 100vh;
    flex-direction: column;
    justify-content: flex-start;
    align-items: stretch;
    padding: 1rem 1rem;
    background-color: #f3f6f8;
    border-top: none;
    border-bottom: none;
    border-right: 1px solid rgba(226, 232, 240, 0.8);
    box-shadow: none;
    gap: 1rem;
    transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .sidebar.is-reduced {
    width: 88px;
    padding: 1.5rem 0.5rem;
  }

  .logo {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 0.5rem;
  }

  .logo svg{
    color: var(--primary-color);
  }

  .sidebar.is-reduced .logo {
    justify-content: center;
    padding: 0;
    gap: 0.5rem;
  }
  .logo-text {
    font-weight: 700;
    font-size: 1.25rem;
    color: var(--primary-color);
    letter-spacing: -0.02em;
    margin: 1rem;
  }
  .logo-icon {
    width: 32px;
    height: 32px;
    color: var(--sb-text);
    flex-shrink: 0;
  }
  .toggle-icon {
    width: 28px;
    height: 28px;
    color: var(--primary-color);
    cursor: pointer;
    transition: color 0.2s ease;
  }

  .toggle-icon:hover {
    color: var(--primary-color);
  }

  .nav-menu {
    flex-direction: column;
    width: 100%;
    gap: 0.5rem;
  }

  .nav-item {
    flex: none;
    width: 100%;
    min-height: 0;
    background: none;
    color: var(--primary-color);
    display: flex;
    flex-direction: row;
    justify-content: flex-start;
    gap: 1rem;
    padding: 0.5rem;
    border-radius: 8px;
    font-size: 0.8rem;
  }
  .nav-item:hover {
    background-color: #063657;
    color: #ffffff;
  }
  .nav-item.active {
    background-color: #063657;
    color: #ffffff;
  }
  .nav-item.active .icon {
    transform: none;
  }
  .sidebar.is-reduced .nav-item {
    justify-content: center;
    padding: 0.8rem 0;
  }
  .nav-label {
    white-space: nowrap;
    animation: fadeIn 0.2s ease forwards;
  }

  .logout {
    margin-top: auto;
    width: 100%;
    border-top: 1px solid var(--sb-border);
    padding-top: 1rem;
  }
  .logout .nav-item:hover {
    background-color: rgba(239, 68, 68, 0.1);
    color: #ef4444;
  }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateX(-5px); }
  to { opacity: 1; transform: translateX(0); }
}
</style>
