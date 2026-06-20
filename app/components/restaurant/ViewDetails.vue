<script setup lang="ts">
import { MAX_CONCURRENT_MEALS_PER_EMPLOYEE } from '~/models/company'

const props = defineProps<{
  restaurantId: string
}>()

const restaurantActions = useRestaurantActions()
const bankStore = useBankStore()

const restaurant = computed(() => restaurantActions.getRestaurantById(props.restaurantId))

const occupiedTables = computed(() => restaurant.value?.tables.filter(table => table.occupied).length ?? 0)
const freeTables = computed(() => restaurant.value?.tables.filter(table => !table.occupied).length ?? 0)

const balance = computed(() => restaurant.value ? bankStore.getBalance(restaurant.value.accountId) : 0)

const currencyFormatter = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })
</script>

<template>
  <div
    v-if="restaurant"
    class="flex flex-col gap-6"
  >
    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-bold">
            {{ restaurant.name }}
          </h2>
          <div class="flex items-center gap-2">
            <UBadge
              color="warning"
              variant="subtle"
              icon="i-lucide-star"
            >
              {{ restaurant.rating }}
            </UBadge>
            <UBadge
              color="primary"
              variant="subtle"
              icon="i-lucide-wallet"
            >
              {{ currencyFormatter.format(balance) }}
            </UBadge>
          </div>
        </div>
      </template>

      <div class="flex flex-wrap gap-4 text-sm text-muted">
        <span class="flex items-center gap-1">
          <UIcon name="i-lucide-users" />
          {{ restaurant.employees.length }} employés
        </span>
        <span class="flex items-center gap-1">
          <UIcon name="i-lucide-square-check" />
          {{ freeTables }} tables libres
        </span>
        <span class="flex items-center gap-1">
          <UIcon name="i-lucide-square-x" />
          {{ occupiedTables }} tables occupées
        </span>
      </div>
    </UCard>

    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold">
            Liste d'attente
          </h3>
          <UBadge
            color="neutral"
            variant="subtle"
          >
            {{ restaurant.waitingList.length }}
          </UBadge>
        </div>
      </template>

      <p
        v-if="restaurant.waitingList.length === 0"
        class="text-sm text-muted"
      >
        Aucun client en attente.
      </p>

      <ul
        v-else
        class="flex flex-col gap-2"
      >
        <li
          v-for="(customer, index) in restaurant.waitingList"
          :key="customer.id"
          class="flex items-center justify-between rounded-lg border border-default px-3 py-2"
        >
          <span class="flex items-center gap-2">
            <UBadge
              color="neutral"
              variant="soft"
              size="sm"
            >
              {{ index + 1 }}
            </UBadge>
            {{ customer.name }}
          </span>
        </li>
      </ul>
    </UCard>

    <UCard>
      <template #header>
        <h3 class="text-lg font-semibold">
          Cuisine
        </h3>
      </template>

      <ul class="flex flex-col gap-2">
        <li
          v-for="employee in restaurant.employees"
          :key="employee.id"
          class="flex items-center justify-between rounded-lg border border-default px-3 py-2"
        >
          <span class="flex items-center gap-2">
            <UIcon name="i-lucide-chef-hat" />
            {{ employee.name }}
          </span>
          <UBadge
            :color="getEmployeeMealCount(restaurant, employee.id) >= MAX_CONCURRENT_MEALS_PER_EMPLOYEE ? 'error' : 'success'"
            variant="subtle"
          >
            {{ getEmployeeMealCount(restaurant, employee.id) }} / {{ MAX_CONCURRENT_MEALS_PER_EMPLOYEE }} repas
          </UBadge>
        </li>
      </ul>
    </UCard>

    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-semibold">
            Commandes à préparer
          </h3>
          <UBadge
            color="neutral"
            variant="subtle"
          >
            {{ restaurant.orderQueue.length }}
          </UBadge>
        </div>
      </template>

      <p
        v-if="restaurant.orderQueue.length === 0"
        class="text-sm text-muted"
      >
        Aucune commande en attente.
      </p>

      <ul
        v-else
        class="flex flex-col gap-2"
      >
        <li
          v-for="(order, index) in restaurant.orderQueue"
          :key="order.id"
          class="flex items-center justify-between rounded-lg border border-default px-3 py-2"
        >
          <span class="flex items-center gap-2">
            <UBadge
              color="neutral"
              variant="soft"
              size="sm"
            >
              {{ index + 1 }}
            </UBadge>
            Table {{ restaurant.tables.find(table => table.id === order.tableId)?.number }} — {{ order.customer.name }}
          </span>
        </li>
      </ul>
    </UCard>

    <UCard>
      <template #header>
        <h3 class="text-lg font-semibold">
          Tables
        </h3>
      </template>

      <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        <div
          v-for="table in restaurant.tables"
          :key="table.id"
          class="flex flex-col gap-2 rounded-lg border p-4"
          :class="table.occupied ? 'border-error/50 bg-error/5' : 'border-success/50 bg-success/5'"
        >
          <div class="flex items-center justify-between">
            <span class="font-semibold">Table {{ table.number }}</span>
            <UBadge
              :color="table.occupied ? 'error' : 'success'"
              variant="subtle"
            >
              {{ table.occupied ? 'Occupée' : 'Libre' }}
            </UBadge>
          </div>

          <span class="flex items-center gap-1 text-sm text-muted">
            <UIcon name="i-lucide-armchair" />
            {{ table.seats }} places
          </span>

          <span
            v-if="table.customer"
            class="text-sm"
          >
            {{ table.customer.name }}
          </span>

          <template v-if="table.occupied">
            <template v-if="getMealForTable(restaurant, table.id)">
              <template v-if="restaurantActions.isMealReady(getMealForTable(restaurant, table.id)!)">
                <UBadge
                  color="success"
                  variant="subtle"
                  icon="i-lucide-bell"
                >
                  Prêt à servir
                </UBadge>
                <UButton
                  label="Servir"
                  color="success"
                  variant="soft"
                  size="sm"
                  @click="restaurantActions.serveMeal(restaurant.id, table.id)"
                />
              </template>
              <template v-else>
                <span class="text-sm text-muted">En préparation…</span>
                <UProgress
                  :model-value="restaurantActions.getMealProgress(getMealForTable(restaurant, table.id)!)"
                  size="sm"
                />
                <UButton
                  label="Libérer"
                  color="error"
                  variant="soft"
                  size="sm"
                  @click="restaurantActions.freeTable(restaurant.id, table.id)"
                />
              </template>
            </template>
            <template v-else>
              <UBadge
                color="warning"
                variant="subtle"
                icon="i-lucide-clock"
              >
                En attente d'un cuisinier
              </UBadge>
              <UButton
                label="Libérer"
                color="error"
                variant="soft"
                size="sm"
                @click="restaurantActions.freeTable(restaurant.id, table.id)"
              />
            </template>
          </template>
          <UButton
            v-else
            label="Asseoir un client"
            color="success"
            variant="soft"
            size="sm"
            :disabled="restaurant.waitingList.length === 0"
            @click="restaurantActions.seatNextWaitingCustomer(restaurant.id, table.id)"
          />
        </div>
      </div>
    </UCard>
  </div>
</template>
