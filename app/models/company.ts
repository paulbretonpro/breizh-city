export interface Customer {
  id: string
  name: string
}

export interface Company {
  id: string
  name: string
}

export interface Employee {
  id: string
  name: string
}

export interface Meal {
  id: string
  tableId: string
  employeeId: string
  startedAt: Date
  readyAt: Date
  price: number
}

export interface Table {
  id: string
  number: number
  seats: number
  occupied: boolean
  customer?: Customer
  mealId?: string
}

// Commande en attente d'être prise en charge par un cuisinier (file FIFO)
export interface Order {
  id: string
  tableId: string
  customer: Customer
  orderedAt: Date
  price: number
}

export interface Restaurant extends Company {
  waitingList: Customer[]
  rating: number
  employees: Employee[]
  tables: Table[]
  meals: Meal[]
  orderQueue: Order[]
  accountId: string
}

// Une cuisson de repas dure 10 minutes de jeu (= 10s réelles à vitesse de base)
export const MEAL_DURATION_MINUTES = 10

// Un employé peut cuisiner 2 repas en même temps
export const MAX_CONCURRENT_MEALS_PER_EMPLOYEE = 2

// Prix payé par un client servi, par place occupée à table
export const PRICE_PER_SEAT = 18
