<script setup>
import { RouterLink, RouterView } from 'vue-router'
import { Notivue, Notification } from 'notivue'
</script>

<template>
  <div v-localize class="localized-app">
    <RouterView />
    <Notivue v-slot="item">
      <Notification :item="item" />
    </Notivue>
  </div>
</template>

<style scoped>
.localized-app { display: contents; }
</style>