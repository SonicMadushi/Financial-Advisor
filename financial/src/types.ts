// User-related interfaces
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  dateOfBirth: Date;
  phoneNumber?: string;
  address?: Address;
  riskTolerance: RiskTolerance;
  createdAt: Date;
  updatedAt: Date;
}

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export type RiskTolerance = 'conservative' | 'moderate' | 'aggressive';

// Financial account interfaces
export interface Account {
  id: string;
  userId: string;
  name: string;
  type: AccountType;
  balance: number;
  currency: string;
  institution: string;
  accountNumber: string;
  isActive: boolean;
  createdAt: Date;
}

export type AccountType = 'checking' | 'savings' | 'investment' | 'retirement' | 'credit_card';

// Transaction interfaces
export interface Transaction {
  id: string;
  accountId: string;
  amount: number;
  description: string;
  category: TransactionCategory;
  date: Date;
  type: TransactionType;
  tags?: string[];
  merchant?: string;
}

export type TransactionCategory = 'food_and_dining' | 'transportation' | 'shopping' | 'entertainment' | 'bills_and_utilities' | 'healthcare' | 'education' | 'investments' | 'income' | 'transfer' | 'other';

export type TransactionType = 'debit' | 'credit';

// Investment portfolio interfaces
export interface Portfolio {
  id: string;
  userId: string;
  name: string;
  totalValue: number;
  holdings: Holding[];
  performance: PortfolioPerformance;
  createdAt: Date;
}

export interface Holding {
  id: string;
  portfolioId: string;
  symbol: string;
  name: string;
  quantity: number;
  averageCost: number;
  currentPrice: number;
  marketValue: number;
  gainLoss: number;
  gainLossPercent: number;
}

export interface PortfolioPerformance {
  oneDay: number;
  oneWeek: number;
  oneMonth: number;
  threeMonths: number;
  sixMonths: number;
  oneYear: number;
  allTime: number;
}

// Goal and planning interfaces
export interface FinancialGoal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: Date;
  category: GoalCategory;
  priority: GoalPriority;
  isCompleted: boolean;
}

export type GoalCategory = 'emergency_fund' | 'vacation' | 'home_down_payment' | 'car_purchase' | 'education' | 'retirement' | 'debt_payoff' | 'investment' | 'other';

export type GoalPriority = 'low' | 'medium' | 'high';

// Budget interfaces
export interface Budget {
  id: string;
  userId: string;
  name: string;
  period: BudgetPeriod;
  categories: BudgetCategory[];
  totalBudgeted: number;
  totalSpent: number;
  startDate: Date;
  endDate: Date;
}

export interface BudgetCategory {
  category: TransactionCategory;
  budgetedAmount: number;
  spentAmount: number;
  remainingAmount: number;
}

export type BudgetPeriod = 'weekly' | 'monthly' | 'quarterly' | 'yearly';

// API response interfaces
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  hasNext: boolean;
  hasPrev: boolean;
}