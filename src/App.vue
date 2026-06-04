<script setup>
import { RouterView } from 'vue-router'
</script>

<template>
  <!-- Top-level transition: fades between the login screen and the app shell. -->
  <RouterView v-slot="{ Component }">
    <Transition name="fade" mode="out-in" appear>
      <component :is="Component" />
    </Transition>
  </RouterView>
</template>
