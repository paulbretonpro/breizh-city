export interface Account {
  id: string
  componentId: string
  transactions: Transaction[]
}

export interface Transaction {
  id: string
  amount: number
  date: Date
  accountId: string
}
