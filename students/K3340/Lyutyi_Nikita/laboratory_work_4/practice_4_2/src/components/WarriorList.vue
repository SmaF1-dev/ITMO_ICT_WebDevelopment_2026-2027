<script setup>
defineProps({
  warriors: { type: Array, required: true },
})
</script>

<template>
  <p v-if="!warriors.length">Персонажей пока нет.</p>
  <ul v-else class="warrior-list">
    <li v-for="warrior in warriors" :key="warrior.id">
      <h3>{{ warrior.name }}</h3>
      <dl>
        <dt>Профессия</dt>
        <dd>{{ warrior.profession_details.title }}</dd>
        <dt>Уровень</dt>
        <dd>{{ warrior.level }}</dd>
        <dt>Навыки</dt>
        <dd>{{ warrior.skill_details.map((skill) => skill.title).join(', ') || 'Нет' }}</dd>
      </dl>
    </li>
  </ul>
</template>
