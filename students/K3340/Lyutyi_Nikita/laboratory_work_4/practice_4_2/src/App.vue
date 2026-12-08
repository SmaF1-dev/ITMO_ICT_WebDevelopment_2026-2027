<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <header class="site-header">
    <div class="shell header-content">
      <span class="site-title">Практическая работа 4.2</span>
      <nav aria-label="Разделы практической работы">
        <RouterLink to="/hi">Первый компонент</RouterLink>
        <RouterLink to="/warriors">Персонажи</RouterLink>
      </nav>
    </div>
  </header>
  <main class="shell page">
    <RouterView />
  </main>
</template>
