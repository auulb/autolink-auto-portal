<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { usePortalStore } from '@/stores'

const store = usePortalStore()
onMounted(() => store.init())
</script>
