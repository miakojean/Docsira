<template>
  <div class="default-shell">
    <slot></slot>
  </div>
</template>

<style scoped>
.default-shell {
  min-height: 100dvh;
  width: 100%;
  background: var(--bg-app, #f4f6fa);
  display: flex;
  flex-direction: column;
}
</style>

