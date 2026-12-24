export enum TransactionType {
  Renda,
  Despesa,
}

export enum TransactionStatus {
  Pending = 0,
  Settled = 1,
  Cancelled = 2,
}

export enum TransactionNature {
  Income = 0,
  Expense = 1,
  Transfer = 2,
  InvoiceSettlement = 3,
  InvestmentAllocation = 4,
  Refund = 5,
  DebtPayment = 6,
  BalanceAdjustment = 7,
}
