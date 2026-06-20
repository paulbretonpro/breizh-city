import type { Customer, Meal, Order, Restaurant } from '~/models/company'
import { PRICE_PER_SEAT } from '~/models/company'
import { getMealProgress as getMealProgressAt, isMealReady as isMealReadyAt, tryStartNextOrder } from '~/utils/restaurant'

export const useRestaurantActions = () => {
  const restaurantStore = useRestaurantStore()
  const timerStore = useTimerStore()
  const bankStore = useBankStore()

  const getRestaurantById = (restaurantId: string): Restaurant | undefined => {
    return restaurantStore.restaurants.find(restaurant => restaurant.id === restaurantId)
  }

  const isMealReady = (meal: Meal): boolean => {
    return isMealReadyAt(meal, timerStore.gameDate)
  }

  const getMealProgress = (meal: Meal): number => {
    return getMealProgressAt(meal, timerStore.gameDate)
  }

  const seatNextWaitingCustomer = (restaurantId: string, tableId: string) => {
    const restaurant = getRestaurantById(restaurantId)
    if (!restaurant) return

    const table = restaurant.tables.find(table => table.id === tableId)
    if (!table || table.occupied) return

    const nextCustomer = restaurant.waitingList.shift()
    if (!nextCustomer) return

    table.occupied = true
    table.customer = nextCustomer

    const order: Order = {
      id: `order-${table.id}-${Date.now()}`,
      tableId: table.id,
      customer: nextCustomer,
      orderedAt: timerStore.gameDate,
      price: table.seats * PRICE_PER_SEAT
    }
    restaurant.orderQueue.push(order)

    tryStartNextOrder(restaurant, timerStore.gameDate)
  }

  const serveMeal = (restaurantId: string, tableId: string) => {
    const restaurant = getRestaurantById(restaurantId)
    if (!restaurant) return

    const table = restaurant.tables.find(table => table.id === tableId)
    if (!table?.mealId) return

    const meal = restaurant.meals.find(meal => meal.id === table.mealId)
    if (!meal) return

    restaurant.meals = restaurant.meals.filter(meal => meal.id !== table.mealId)
    table.mealId = undefined

    // Le client paie son repas une fois servi
    bankStore.addTransaction(restaurant.accountId, {
      id: `txn-${meal.id}`,
      amount: meal.price,
      date: timerStore.gameDate,
      accountId: restaurant.accountId
    })

    // La table est libérée dès que le client a payé
    table.occupied = false
    table.customer = undefined

    tryStartNextOrder(restaurant, timerStore.gameDate)
  }

  const freeTable = (restaurantId: string, tableId: string) => {
    const restaurant = getRestaurantById(restaurantId)
    if (!restaurant) return

    const table = restaurant.tables.find(table => table.id === tableId)
    if (!table) return

    if (table.mealId) {
      restaurant.meals = restaurant.meals.filter(meal => meal.id !== table.mealId)
    }
    restaurant.orderQueue = restaurant.orderQueue.filter(order => order.tableId !== tableId)

    table.occupied = false
    table.customer = undefined
    table.mealId = undefined

    tryStartNextOrder(restaurant, timerStore.gameDate)
  }

  const addToWaitingList = (restaurantId: string, customer: Customer) => {
    const restaurant = getRestaurantById(restaurantId)
    if (!restaurant) return

    restaurant.waitingList.push(customer)
  }

  return {
    getRestaurantById,
    isMealReady,
    getMealProgress,
    seatNextWaitingCustomer,
    serveMeal,
    freeTable,
    addToWaitingList
  }
}
