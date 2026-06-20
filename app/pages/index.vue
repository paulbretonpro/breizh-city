<script setup lang="ts">
const timerStore = useTimerStore()

const formattedTime = computed(() => {
  const hours = timerStore.gameDate.getHours().toString().padStart(2, '0')
  const minutes = timerStore.gameDate.getMinutes().toString().padStart(2, '0')
  return `${hours}:${minutes}`
})

onMounted(() => {
  timerStore.start()
})
</script>

<template>
  <div>
    <div class="flex items-center gap-4 p-4">
      <span class="text-2xl font-bold tabular-nums">{{ formattedTime }}</span>

      <UButton
        :icon="timerStore.isRunning ? 'i-lucide-pause' : 'i-lucide-play'"
        :label="timerStore.isRunning ? 'Pause' : 'Lecture'"
        color="neutral"
        @click="timerStore.isRunning ? timerStore.pause() : timerStore.start()"
      />

      <UButton
        icon="i-lucide-fast-forward"
        :label="`x${timerStore.speedMultipliers[timerStore.speedIndex]}`"
        color="neutral"
        variant="outline"
        @click="timerStore.cycleSpeed()"
      />
    </div>

    <div class="max-w-4xl mx-auto p-4">
      <RestaurantViewDetails restaurant-id="le-galet" />
    </div>
  </div>
</template>
