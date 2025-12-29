
export interface DaySummary {
  date: string;
  profit: number;
  accounts: number;
}

export interface TypeStats {
  type: string;
  totalProfit: number;
  totalAccounts: number;
  totalDeposits: number;
  totalWithdrawals: number;
  totalChests: number;
}

export interface UserState {
  id: string;
  name: string;
  avatarUrl?: string;
  password?: string;
  startingValue: number;
  currentValue: number;
  depositsCount: number;
  withdrawalsCount: number;
  chestsCount: number;
  accountsCount: number;
  totalDepositsValue: number;
  totalWithdrawalsValue: number;
  totalChestsValue: number;
  lastActiveDate: string;
  history: DaySummary[];
  typeStats: TypeStats[];
  isRegistered: boolean;
  isAdmin: boolean;
  usedRemittanceTypes: string[];
}

export enum AppStep {
  SPLASH = 'SPLASH',
  USER_SELECTION = 'USER_SELECTION',
  WELCOME = 'WELCOME',
  STARTING_VALUE = 'STARTING_VALUE',
  DASHBOARD = 'DASHBOARD'
}
