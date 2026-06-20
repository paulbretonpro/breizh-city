import type { Restaurant } from '~/models/company'
import { PRICE_PER_SEAT } from '~/models/company'
import { addMinutes, CUSTOMER_SPAWN_INTERVAL_MINUTES, tryStartNextOrder, trySpawnWaitingCustomer } from '~/utils/restaurant'

export const useRestaurantStore = defineStore('restaurant', () => {
  const timerStore = useTimerStore()
  const bankStore = useBankStore()

  const restaurants = ref<Restaurant[]>([
    {
      id: 'le-galet',
      name: 'Le Galet',
      rating: 4.3,
      accountId: 'acc-le-galet',
      employees: [
        { id: 'e1', name: 'Erwan' }
      ],
      waitingList: [
        { id: 'c1', name: 'Anna Le Roux' },
        { id: 'c2', name: 'Yann Morvan' },
        { id: 'c3', name: 'Camille Quéré' }
      ],
      tables: [
        { id: 't1', number: 1, seats: 2, occupied: true, customer: { id: 'c10', name: 'Famille Tanguy' }, mealId: 'm1' },
        { id: 't2', number: 2, seats: 4, occupied: true, customer: { id: 'c11', name: 'Sophie Le Bras' } },
        { id: 't3', number: 3, seats: 4, occupied: false },
        { id: 't4', number: 4, seats: 2, occupied: true, customer: { id: 'c12', name: 'Marc Guého' } },
        { id: 't5', number: 5, seats: 6, occupied: false },
        { id: 't6', number: 6, seats: 2, occupied: true, customer: { id: 'c13', name: 'Tiphaine Le Goff' } }
      ],
      meals: [
        { id: 'm1', tableId: 't1', employeeId: 'e1', startedAt: addMinutes(timerStore.gameDate, -8), readyAt: addMinutes(timerStore.gameDate, 2), price: 2 * PRICE_PER_SEAT }
      ],
      orderQueue: [
        { id: 'o1', tableId: 't2', customer: { id: 'c11', name: 'Sophie Le Bras' }, orderedAt: addMinutes(timerStore.gameDate, -3), price: 4 * PRICE_PER_SEAT },
        { id: 'o2', tableId: 't4', customer: { id: 'c12', name: 'Marc Guého' }, orderedAt: addMinutes(timerStore.gameDate, -1), price: 2 * PRICE_PER_SEAT },
        { id: 'o3', tableId: 't6', customer: { id: 'c13', name: 'Tiphaine Le Goff' }, orderedAt: timerStore.gameDate, price: 2 * PRICE_PER_SEAT }
      ]
    }
  ])

  if (!bankStore.getAccountById('acc-le-galet')) {
    bankStore.addAccount({
      id: 'acc-le-galet',
      componentId: 'le-galet',
      transactions: [
        { id: 'txn-init', amount: 500, date: timerStore.gameDate, accountId: 'acc-le-galet' }
      ]
    })
  }

  // La cuisine peut déjà avoir de la capacité libre au démarrage : on traite la file initiale
  restaurants.value.forEach(restaurant => tryStartNextOrder(restaurant, timerStore.gameDate))

  // L'arrivée de nouveaux clients suit le temps de jeu, comme la cuisson des repas
  const lastCustomerSpawnCheck = new Map<string, Date>()

  watch(() => timerStore.gameDate, (gameDate) => {
    for (const restaurant of restaurants.value) {
      const lastCheck = lastCustomerSpawnCheck.get(restaurant.id)
      if (!lastCheck) {
        lastCustomerSpawnCheck.set(restaurant.id, gameDate)
        continue
      }

      const elapsedMinutes = (gameDate.getTime() - lastCheck.getTime()) / (60 * 1000)
      if (elapsedMinutes < CUSTOMER_SPAWN_INTERVAL_MINUTES) continue

      lastCustomerSpawnCheck.set(restaurant.id, gameDate)
      trySpawnWaitingCustomer(restaurant)
    }
  }, { deep: true })

  return {
    restaurants
  }
})
