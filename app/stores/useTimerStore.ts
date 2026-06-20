export const useTimerStore = defineStore('timer', () => {
  // Date et heure actuelles dans le jeu
  const gameDate = ref<Date>(new Date())

  // Ratio temps réel -> temps de jeu : `realSeconds` secondes réelles = `gameMinutes` minutes de jeu
  const realSeconds = ref<number>(1)
  const gameMinutes = ref<number>(1)

  const isRunning = ref(false)
  let intervalId: ReturnType<typeof setInterval> | null = null

  const TICK_MS = 1000

  // Ex: setSpeed(1, 30) -> 1s réelle = 30min de jeu / setSpeed(10, 60) -> 10s réelles = 1h de jeu
  const setSpeed = (newRealSeconds: number, newGameMinutes: number) => {
    realSeconds.value = newRealSeconds
    gameMinutes.value = newGameMinutes
  }

  const tick = () => {
    const gameMsPerTick = (gameMinutes.value * 60 * 1000 / realSeconds.value) * (TICK_MS / 1000)
    gameDate.value = new Date(gameDate.value.getTime() + gameMsPerTick)
  }

  const start = () => {
    if (isRunning.value) return
    isRunning.value = true
    intervalId = setInterval(tick, TICK_MS)
  }

  const pause = () => {
    isRunning.value = false
    if (intervalId) {
      clearInterval(intervalId)
      intervalId = null
    }
  }

  const reset = (date: Date = new Date()) => {
    pause()
    gameDate.value = date
  }

  // Vitesses disponibles, en multiples de la vitesse de base (1s réelle = 1min de jeu)
  const BASE_GAME_MINUTES_PER_REAL_SECOND = 1
  const speedMultipliers = [1, 2, 4, 8]
  const speedIndex = ref(0)

  const cycleSpeed = () => {
    speedIndex.value = (speedIndex.value + 1) % speedMultipliers.length
    setSpeed(1, BASE_GAME_MINUTES_PER_REAL_SECOND * speedMultipliers[speedIndex.value]!)
  }

  onScopeDispose(() => pause())

  return {
    gameDate,
    realSeconds,
    gameMinutes,
    isRunning,
    speedMultipliers,
    speedIndex,
    setSpeed,
    cycleSpeed,
    start,
    pause,
    reset
  }
})
