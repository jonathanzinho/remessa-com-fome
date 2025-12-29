
import React, { useState, useEffect } from 'react';
import WelcomeScreen from './components/WelcomeScreen';
import StartingValueScreen from './components/StartingValueScreen';
import Dashboard from './components/Dashboard';
import UserSelector from './components/UserSelector';
import SplashScreen from './components/SplashScreen';
import DesktopGuard from './components/DesktopGuard';
import { AppStep, UserState, DaySummary, TypeStats } from './types';

// Função auxiliar para criar um estado inicial de usuário
const createInitialUser = (id: string, name: string, isAdmin: boolean = false, avatarUrl?: string, password?: string): UserState => ({
  id,
  name,
  avatarUrl,
  password: password || "12222",
  startingValue: 0,
  currentValue: 0,
  depositsCount: 0,
  withdrawalsCount: 0,
  chestsCount: 0,
  accountsCount: 0,
  totalDepositsValue: 0,
  totalWithdrawalsValue: 0,
  totalChestsValue: 0,
  lastActiveDate: new Date().toLocaleDateString('pt-BR'),
  history: [],
  typeStats: [],
  isRegistered: false,
  isAdmin,
  usedRemittanceTypes: []
});

const generateMockHistory = (days: number): DaySummary[] => {
  const history: DaySummary[] = [];
  const today = new Date();
  for (let i = 1; i <= days; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    history.push({
      date: date.toLocaleDateString('pt-BR'),
      profit: Math.floor(Math.random() * 1500) - 300,
      accounts: Math.floor(Math.random() * 40) + 10
    });
  }
  return history;
};

const PREDEFINED_USERS: UserState[] = [
  { 
    ...createInitialUser('user-isopor', 'Isopor', false, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop'), 
    isRegistered: true,
    startingValue: 1200,
    currentValue: 1850.50,
    accountsCount: 24,
    totalDepositsValue: 2500,
    totalWithdrawalsValue: 3150.50,
    totalChestsValue: 150,
    history: generateMockHistory(7),
    usedRemittanceTypes: ['CHINESA', 'BR'],
    typeStats: [
      { type: 'CHINESA', totalProfit: 450, totalAccounts: 14, totalDeposits: 1500, totalWithdrawals: 1950, totalChests: 0 },
      { type: 'BR', totalProfit: 200.50, totalAccounts: 10, totalDeposits: 1000, totalWithdrawals: 1200.50, totalChests: 0 }
    ]
  },
  { 
    ...createInitialUser('user-john', 'John', false, 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop'), 
    isRegistered: true,
    startingValue: 800,
    currentValue: 740,
    accountsCount: 12,
    totalDepositsValue: 1000,
    totalWithdrawalsValue: 940,
    totalChestsValue: 0,
    history: generateMockHistory(5),
    usedRemittanceTypes: ['USA', 'CRYPTO'],
    typeStats: [
      { type: 'USA', totalProfit: -60, totalAccounts: 12, totalDeposits: 1000, totalWithdrawals: 940, totalChests: 0 }
    ]
  },
  { 
    ...createInitialUser('user-kurama', 'Kurama', false, 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&h=150&fit=crop'), 
    isRegistered: true,
    startingValue: 3000,
    currentValue: 4120.75,
    accountsCount: 45,
    totalDepositsValue: 5000,
    totalWithdrawalsValue: 6120.75,
    totalChestsValue: 350,
    history: generateMockHistory(10),
    usedRemittanceTypes: ['CHINESA', 'EURO', 'DIRECT'],
    typeStats: [
      { type: 'CHINESA', totalProfit: 1120.75, totalAccounts: 45, totalDeposits: 5000, totalWithdrawals: 6120.75, totalChests: 0 }
    ]
  },
  { 
    ...createInitialUser('user-mt', 'Mt', false, 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop'), 
    isRegistered: true,
    startingValue: 500,
    currentValue: 1200,
    accountsCount: 18,
    totalDepositsValue: 500,
    totalWithdrawalsValue: 1200,
    totalChestsValue: 100,
    history: generateMockHistory(3),
    usedRemittanceTypes: ['BR'],
    typeStats: [
      { type: 'BR', totalProfit: 700, totalAccounts: 18, totalDeposits: 500, totalWithdrawals: 1200, totalChests: 0 }
    ]
  },
  { 
    ...createInitialUser('user-pedrin', 'Pedrin', false, 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&h=150&fit=crop'), 
    isRegistered: true,
    startingValue: 1500,
    currentValue: 1500,
    accountsCount: 0,
    history: generateMockHistory(6),
    usedRemittanceTypes: ['USA'],
    typeStats: []
  },
  { 
    ...createInitialUser('user-master', 'Master', true, 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150&h=150&fit=crop'), 
    isRegistered: true 
  }
];

const sortUsers = (usersList: UserState[]) => {
  return [...usersList].sort((a, b) => {
    if (a.isAdmin) return 1;
    if (b.isAdmin) return -1;
    return a.name.localeCompare(b.name);
  });
};

const App: React.FC = () => {
  const [users, setUsers] = useState<UserState[]>([]);
  const [currentUser, setCurrentUser] = useState<UserState | null>(null);
  const [currentStep, setCurrentStep] = useState<AppStep>(AppStep.SPLASH);

  useEffect(() => {
    const savedUsers = localStorage.getItem('ga_users_list');
    if (savedUsers) {
      const parsed: UserState[] = JSON.parse(savedUsers);
      setUsers(sortUsers(parsed));
    } else {
      setUsers(sortUsers(PREDEFINED_USERS));
      localStorage.setItem('ga_users_list', JSON.stringify(PREDEFINED_USERS));
    }
  }, []);

  const saveUsers = (updatedUsers: UserState[]) => {
    const sorted = sortUsers(updatedUsers);
    setUsers(sorted);
    localStorage.setItem('ga_users_list', JSON.stringify(sorted));
  };

  const processDailyReset = (user: UserState): UserState => {
    if (user.isAdmin) return user;

    const today = new Date().toLocaleDateString('pt-BR');
    if (user.lastActiveDate !== today && user.lastActiveDate !== "") {
      const profit = user.currentValue - user.startingValue;
      
      const newHistoryEntry: DaySummary = {
        date: user.lastActiveDate,
        profit: profit,
        accounts: user.accountsCount
      };

      return {
        ...user,
        startingValue: 0,
        currentValue: 0,
        depositsCount: 0,
        withdrawalsCount: 0,
        chestsCount: 0,
        accountsCount: 0,
        totalDepositsValue: 0,
        totalWithdrawalsValue: 0,
        totalChestsValue: 0,
        lastActiveDate: today,
        history: [...(user.history || []), newHistoryEntry]
      };
    }
    return { ...user, lastActiveDate: today };
  };

  const handleSelectUser = (user: UserState) => {
    const processedUser = processDailyReset(user);
    
    if (processedUser.isAdmin) {
      setCurrentUser(processedUser);
      setCurrentStep(AppStep.DASHBOARD);
      return;
    }

    if (processedUser.startingValue === 0) {
      setCurrentUser(processedUser);
      setCurrentStep(AppStep.STARTING_VALUE);
    } else {
      setCurrentUser(processedUser);
      const updatedUsers = users.map(u => u.id === processedUser.id ? processedUser : u);
      saveUsers(updatedUsers);
      setCurrentStep(AppStep.DASHBOARD);
    }
  };

  const handleNewUserRequest = () => {
    setCurrentStep(AppStep.WELCOME);
  };

  const handleNameSubmit = (name: string, avatarUrl?: string, password?: string) => {
    const isAdmin = name.toLowerCase().trim() === 'admin' || name.toLowerCase().trim() === 'master';
    const finalAvatar = avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&color=fff&size=150`;
    const newUser = createInitialUser(crypto.randomUUID(), name, isAdmin, finalAvatar, password);
    setCurrentUser(newUser);
    if (isAdmin) {
      setCurrentStep(AppStep.DASHBOARD);
    } else {
      setCurrentStep(AppStep.STARTING_VALUE);
    }
  };

  const handleValueSubmit = (value: number) => {
    if (!currentUser) return;
    const updatedUser: UserState = { 
      ...currentUser, 
      startingValue: value, 
      currentValue: value,
      isRegistered: true 
    };
    setCurrentUser(updatedUser);
    
    const userExists = users.some(u => u.id === updatedUser.id);
    const updatedUsersList = userExists 
      ? users.map(u => u.id === updatedUser.id ? updatedUser : u)
      : [...users, updatedUser];
      
    saveUsers(updatedUsersList);
    setCurrentStep(AppStep.DASHBOARD);
  };

  const onUpdateUser = (updatedUser: UserState) => {
    setCurrentUser(updatedUser);
    const updatedUsers = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    saveUsers(updatedUsers);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentStep(AppStep.USER_SELECTION);
  };

  return (
    <DesktopGuard>
      <div className="min-h-screen bg-slate-950 text-slate-50 antialiased overflow-x-hidden">
        {currentStep === AppStep.SPLASH && (
          <SplashScreen onEnter={() => setCurrentStep(AppStep.USER_SELECTION)} />
        )}

        {currentStep === AppStep.USER_SELECTION && (
          <UserSelector 
            users={users} 
            onSelect={handleSelectUser} 
            onAddNew={handleNewUserRequest} 
            onUpdateUsers={saveUsers}
          />
        )}

        {currentStep === AppStep.WELCOME && (
          <WelcomeScreen onConfirm={handleNameSubmit} />
        )}

        {currentStep === AppStep.STARTING_VALUE && (
          <StartingValueScreen userName={currentUser?.name || ''} onConfirm={handleValueSubmit} />
        )}

        {currentStep === AppStep.DASHBOARD && currentUser && (
          <Dashboard 
            user={currentUser} 
            allUsers={users}
            onUpdateUser={onUpdateUser} 
            onLogout={handleLogout}
          />
        )}
      </div>
    </DesktopGuard>
  );
};

export default App;
