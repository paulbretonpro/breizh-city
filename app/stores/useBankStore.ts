import type { Account, Transaction } from '~/models/bank'

export const useBankStore = defineStore('bank', () => {
  const accounts = ref<Account[]>([])

  const addAccount = (account: Account) => {
    accounts.value.push(account)
  }

  const removeAccount = (accountId: string) => {
    accounts.value = accounts.value.filter(account => account.id !== accountId)
  }

  const getAccountById = (accountId: string): Account | undefined => {
    return accounts.value.find(account => account.id === accountId)
  }

  const addTransaction = (accountId: string, transaction: Transaction) => {
    const account = getAccountById(accountId)
    if (!account) return

    account.transactions.push(transaction)
  }

  const getBalance = (accountId: string): number => {
    const account = getAccountById(accountId)
    if (!account) return 0

    return account.transactions.reduce((balance, transaction) => balance + transaction.amount, 0)
  }

  return {
    accounts,
    addAccount,
    removeAccount,
    getAccountById,
    addTransaction,
    getBalance
  }
})
