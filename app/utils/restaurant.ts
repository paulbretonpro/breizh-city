import type { Meal, Restaurant } from '~/models/company'
import { MAX_CONCURRENT_MEALS_PER_EMPLOYEE, MEAL_DURATION_MINUTES } from '~/models/company'

export const addMinutes = (date: Date, minutes: number): Date => new Date(date.getTime() + minutes * 60 * 1000)

// Intervalle de temps de jeu entre deux tentatives d'arrivée d'un nouveau client
export const CUSTOMER_SPAWN_INTERVAL_MINUTES = 30

export const WALK_IN_CUSTOMER_NAMES = [
  'Erwann Le Gall',
  'Maël Pennec',
  'Lucie Briand',
  'Noah Le Floch',
  'Inès Cariou',
  'Gwenaël Le Bot',
  'Solène Even',
  'Hugo Tanguy'
]

export const getEmployeeMealCount = (restaurant: Restaurant, employeeId: string): number => {
  return restaurant.meals.filter(meal => meal.employeeId === employeeId).length
}

const findAvailableEmployee = (restaurant: Restaurant) => {
  return restaurant.employees.find(employee => getEmployeeMealCount(restaurant, employee.id) < MAX_CONCURRENT_MEALS_PER_EMPLOYEE)
}

// Affecte un cuisinier disponible à la prochaine commande de la file FIFO
export const tryStartNextOrder = (restaurant: Restaurant, gameDate: Date) => {
  while (restaurant.orderQueue.length > 0) {
    const employee = findAvailableEmployee(restaurant)
    if (!employee) break

    const order = restaurant.orderQueue.shift()!
    const table = restaurant.tables.find(table => table.id === order.tableId)
    if (!table) continue

    const meal: Meal = {
      id: `meal-${table.id}-${Date.now()}`,
      tableId: table.id,
      employeeId: employee.id,
      startedAt: gameDate,
      readyAt: addMinutes(gameDate, MEAL_DURATION_MINUTES),
      price: order.price
    }
    restaurant.meals.push(meal)
    table.mealId = meal.id
  }
}

export const getMealForTable = (restaurant: Restaurant, tableId: string): Meal | undefined => {
  const table = restaurant.tables.find(table => table.id === tableId)
  if (!table?.mealId) return undefined
  return restaurant.meals.find(meal => meal.id === table.mealId)
}

export const isMealReady = (meal: Meal, gameDate: Date): boolean => {
  return gameDate >= meal.readyAt
}

export const getMealProgress = (meal: Meal, gameDate: Date): number => {
  const total = meal.readyAt.getTime() - meal.startedAt.getTime()
  const elapsed = gameDate.getTime() - meal.startedAt.getTime()
  return Math.min(100, Math.max(0, (elapsed / total) * 100))
}

// Un nouveau client arrive avec une chance proportionnelle à la note du restaurant (note / 5)
export const trySpawnWaitingCustomer = (restaurant: Restaurant) => {
  if (Math.random() > restaurant.rating / 5) return

  const name = WALK_IN_CUSTOMER_NAMES[Math.floor(Math.random() * WALK_IN_CUSTOMER_NAMES.length)]!
  restaurant.waitingList.push({ id: `walkin-${Date.now()}`, name })
}
