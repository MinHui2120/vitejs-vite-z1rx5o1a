import React, { useEffect, useMemo, useState } from 'react';
import './App.css';
import {
  Sun,
  Wallet,
  BarChart3,
  Settings,
  Plus,
  Trash2,
  Utensils,
  ShoppingBag,
  Bus,
  Home,
  Coffee,
  Smartphone,
  Banknote,
  Building2,
  Pencil,
  X,
} from 'lucide-react';

type View = 'home' | 'stats' | 'settings';
type Lang = 'zh' | 'en';
type RecordType = 'expense' | 'income';
type AccountType = 'cash' | 'tng' | 'bank';
type Category =
  | 'food'
  | 'shopping'
  | 'transport'
  | 'housing'
  | 'entertainment'
  | 'digital'
  | 'salary';

type Transaction = {
  id: number;
  type: RecordType;
  category: Category;
  amount: number;
  note: string;
  date: string;
  accountId: string;
};

type Account = {
  id: string;
  name: string;
  type: AccountType;
};

type Goal = {
  title: string;
  targetAmount: number;
};

const translations = {
  zh: {
    appName: '葵花记账',
    home: '金库',
    stats: '报表',
    settings: '设置',
    recent: '最近流水',
    add: '记录生活',
    expense: '支出',
    income: '收入',
    noRecord: '暂无记录',
    totalBalance: '总余额',
    myAccounts: '我的账户',
    manageAccounts: '账户管理',
    addAccount: '新增账户',
    close: '关闭',
    save: '保存',
    amount: '金额',
    note: '备注',
    selectAccount: '选择账户',
    selectCategory: '选择类型',
    language: '语言',
    newBank: '新银行账户',
    cannotDeleteUsed: '这个账户已经有关联记录，暂时不能删除。',
    goalSetting: '目标设置',
    goalName: '目标名称',
    goalAmount: '目标金额',
    goalReached: '已达成目标 🌻',
    goalRemaining: '还差 RM {amount}',
    topSpending: '最高消费排名',
    food: '餐饮',
    shopping: '购物',
    transport: '交通',
    housing: '居住',
    entertainment: '娱乐',
    digital: '数码',
    salary: '工资',
    unnamedAccount: '未命名账户',
  },
  en: {
    appName: 'Sunflower Wallet',
    home: 'Accounts',
    stats: 'Analytics',
    settings: 'Settings',
    recent: 'History',
    add: 'Add Record',
    expense: 'Expense',
    income: 'Income',
    noRecord: 'No Record',
    totalBalance: 'Total Balance',
    myAccounts: 'My Accounts',
    manageAccounts: 'Manage Accounts',
    addAccount: 'Add Account',
    close: 'Close',
    save: 'Save',
    amount: 'Amount',
    note: 'Note',
    selectAccount: 'Select Account',
    selectCategory: 'Category',
    language: 'Language',
    newBank: 'New Bank Account',
    cannotDeleteUsed:
      'This account already has linked transactions and cannot be deleted.',
    goalSetting: 'Goal Setting',
    goalName: 'Goal Name',
    goalAmount: 'Goal Amount',
    goalReached: 'Goal reached 🌻',
    goalRemaining: 'RM {amount} to go',
    topSpending: 'Top Spending Ranking',
    food: 'Food',
    shopping: 'Shopping',
    transport: 'Transport',
    housing: 'Housing',
    entertainment: 'Entertainment',
    digital: 'Digital',
    salary: 'Salary',
    unnamedAccount: 'Unnamed Account',
  },
};

const categoryIcons: Record<Category, React.ReactNode> = {
  food: <Utensils size={18} />,
  shopping: <ShoppingBag size={18} />,
  transport: <Bus size={18} />,
  housing: <Home size={18} />,
  entertainment: <Coffee size={18} />,
  digital: <Smartphone size={18} />,
  salary: <Banknote size={18} />,
};

const accountIcons: Record<AccountType, React.ReactNode> = {
  cash: <Banknote size={18} />,
  tng: <Smartphone size={18} />,
  bank: <Building2 size={18} />,
};

const DEFAULT_ACCOUNTS: Account[] = [
  { id: '1', name: 'Cash', type: 'cash' },
  { id: '2', name: 'TNG', type: 'tng' },
  { id: '3', name: 'Maybank', type: 'bank' },
  { id: '4', name: 'CIMB', type: 'bank' },
];

const DEFAULT_TRANSACTIONS: Transaction[] = [
  {
    id: 1,
    type: 'expense',
    category: 'food',
    amount: 15,
    note: 'Lunch at Mamak',
    date: '2026-03-31',
    accountId: '2',
  },
  {
    id: 2,
    type: 'income',
    category: 'salary',
    amount: 3000,
    note: 'Salary',
    date: '2026-03-28',
    accountId: '3',
  },
  {
    id: 3,
    type: 'expense',
    category: 'shopping',
    amount: 120,
    note: 'Groceries',
    date: '2026-03-27',
    accountId: '3',
  },
  {
    id: 4,
    type: 'expense',
    category: 'transport',
    amount: 30,
    note: 'Grab',
    date: '2026-03-26',
    accountId: '2',
  },
  {
    id: 5,
    type: 'expense',
    category: 'digital',
    amount: 58,
    note: 'Spotify + App',
    date: '2026-03-25',
    accountId: '1',
  },
  {
    id: 6,
    type: 'expense',
    category: 'food',
    amount: 42,
    note: 'Dinner',
    date: '2026-03-24',
    accountId: '4',
  },
];

const DEFAULT_GOAL: Goal = {
  title: 'New Laptop',
  targetAmount: 5000,
};

export default function App() {
  const [view, setView] = useState<View>('home');
  const [lang, setLang] = useState<Lang>('zh');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);

  const [accounts, setAccounts] = useState<Account[]>(DEFAULT_ACCOUNTS);
  const [transactions, setTransactions] =
    useState<Transaction[]>(DEFAULT_TRANSACTIONS);
  const [goal, setGoal] = useState<Goal>(DEFAULT_GOAL);

  const [form, setForm] = useState({
    type: 'expense' as RecordType,
    category: 'food' as Category,
    amount: '',
    note: '',
    accountId: '1',
  });

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('sunflower-lang') as Lang | null;
      if (savedLang === 'zh' || savedLang === 'en') {
        setLang(savedLang);
      }
    } catch (error) {
      console.log('lang load failed');
    }
  }, []);

  useEffect(() => {
    try {
      const savedAccounts = localStorage.getItem('sunflower-accounts');
      if (savedAccounts) {
        const parsed = JSON.parse(savedAccounts);
        if (Array.isArray(parsed)) {
          setAccounts(parsed);
        }
      }
    } catch (error) {
      console.log('accounts load failed');
    }
  }, []);

  useEffect(() => {
    try {
      const savedTransactions = localStorage.getItem('sunflower-transactions');
      if (savedTransactions) {
        const parsed = JSON.parse(savedTransactions);
        if (Array.isArray(parsed)) {
          setTransactions(parsed);
        }
      }
    } catch (error) {
      console.log('transactions load failed');
    }
  }, []);

  useEffect(() => {
    try {
      const savedGoal = localStorage.getItem('sunflower-goal');
      if (savedGoal) {
        const parsed = JSON.parse(savedGoal);
        if (parsed && typeof parsed === 'object') {
          setGoal(parsed);
        }
      }
    } catch (error) {
      console.log('goal load failed');
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('sunflower-lang', lang);
    } catch (error) {
      console.log('lang save failed');
    }
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem('sunflower-accounts', JSON.stringify(accounts));
    } catch (error) {
      console.log('accounts save failed');
    }
  }, [accounts]);

  useEffect(() => {
    try {
      localStorage.setItem(
        'sunflower-transactions',
        JSON.stringify(transactions)
      );
    } catch (error) {
      console.log('transactions save failed');
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem('sunflower-goal', JSON.stringify(goal));
    } catch (error) {
      console.log('goal save failed');
    }
  }, [goal]);

  const t = translations[lang];

  const totalBalance = useMemo(() => {
    return transactions.reduce((sum, item) => {
      return item.type === 'income' ? sum + item.amount : sum - item.amount;
    }, 0);
  }, [transactions]);

  const accountBalances = useMemo(() => {
    return accounts.map((acc) => {
      const balance = transactions.reduce((sum, item) => {
        if (item.accountId !== acc.id) return sum;
        return item.type === 'income' ? sum + item.amount : sum - item.amount;
      }, 0);

      return {
        ...acc,
        balance,
      };
    });
  }, [accounts, transactions]);

  const goalProgress = useMemo(() => {
    if (!goal.targetAmount || goal.targetAmount <= 0) return 0;
    return Math.min((totalBalance / goal.targetAmount) * 100, 100);
  }, [goal.targetAmount, totalBalance]);

  const topSpending = useMemo(() => {
    const expenseOnly = transactions.filter((item) => item.type === 'expense');
    return [...expenseOnly].sort((a, b) => b.amount - a.amount).slice(0, 5);
  }, [transactions]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!amount) return;

    setTransactions((prev) => [
      {
        id: Date.now(),
        type: form.type,
        category: form.category,
        amount,
        note: form.note || (form.type === 'income' ? 'Income' : 'Expense'),
        date: new Date().toISOString().split('T')[0],
        accountId: form.accountId,
      },
      ...prev,
    ]);

    setForm({
      type: 'expense',
      category: 'food',
      amount: '',
      note: '',
      accountId: accounts[0]?.id || '',
    });

    setIsModalOpen(false);
  };

  const deleteTransaction = (id: number) => {
    setTransactions((prev) => prev.filter((item) => item.id !== id));
  };

  const addBankAccount = () => {
    const newId = Date.now().toString();
    setAccounts((prev) => [
      ...prev,
      {
        id: newId,
        name: t.newBank,
        type: 'bank',
      },
    ]);
  };

  const renameAccount = (id: string, newName: string) => {
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.id === id
          ? { ...acc, name: emptySafe(newName, t.unnamedAccount) }
          : acc
      )
    );
  };

  const deleteAccount = (id: string) => {
    const isUsed = transactions.some((item) => item.accountId === id);
    if (isUsed) {
      alert(t.cannotDeleteUsed);
      return;
    }

    const remainingAccounts = accounts.filter((acc) => acc.id !== id);
    setAccounts(remainingAccounts);

    setForm((prev) => ({
      ...prev,
      accountId:
        prev.accountId === id ? remainingAccounts[0]?.id || '' : prev.accountId,
    }));

    if (editingAccountId === id) {
      setEditingAccountId(null);
    }
  };

  const openModal = () => {
    setForm((prev) => ({
      ...prev,
      accountId: prev.accountId || accounts[0]?.id || '',
    }));
    setIsModalOpen(true);
  };

  return (
    <div className="app">
      <header className="top-bar">
        <div className="brand">
          <div className="brand-icon">
            <Sun size={20} />
          </div>
          <h1>{t.appName}</h1>
        </div>
      </header>

      <main className="content">
        {view === 'home' && (
          <>
            <div className="balance-card">
              <p>{t.totalBalance}</p>
              <h2>RM {totalBalance.toLocaleString()}</h2>

              <div className="goal-progress-block">
                <div className="goal-progress-head">
                  <span className="goal-title-inline">
                    {goal.title || t.goalName}
                  </span>
                  <span>{goalProgress.toFixed(1)}%</span>
                </div>

                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${goalProgress}%` }}
                  />
                </div>

                <p className="goal-progress-text">
                  {goalProgress >= 100
                    ? t.goalReached
                    : t.goalRemaining.replace(
                        '{amount}',
                        Math.max(
                          goal.targetAmount - totalBalance,
                          0
                        ).toLocaleString()
                      )}
                </p>
              </div>
            </div>

            <section>
              <div className="section-title-row">
                <h3>{t.myAccounts}</h3>
              </div>

              <div className="accounts-row">
                {accountBalances.map((acc) => (
                  <div className="account-card" key={acc.id}>
                    <div className="account-card-top">
                      <div className="account-icon">
                        {accountIcons[acc.type]}
                      </div>
                      <p>{acc.name}</p>
                    </div>
                    <div className="account-balance">
                      RM {acc.balance.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h3>{t.recent}</h3>

              {transactions.length === 0 ? (
                <div className="empty-card">{t.noRecord}</div>
              ) : (
                transactions.map((item) => {
                  const account = accounts.find(
                    (acc) => acc.id === item.accountId
                  );

                  return (
                    <div className="transaction-card" key={item.id}>
                      <div className="transaction-left">
                        <div className="category-icon">
                          {categoryIcons[item.category] || <Wallet size={18} />}
                        </div>
                        <div className="transaction-text">
                          <p className="transaction-note">{item.note}</p>
                          <span>
                            {item.date} · {account?.name || '-'}
                          </span>
                        </div>
                      </div>

                      <div className="transaction-right">
                        <strong
                          className={
                            item.type === 'income'
                              ? 'amount-income'
                              : 'amount-expense'
                          }
                        >
                          {item.type === 'income' ? '+' : '-'}RM {item.amount}
                        </strong>
                        <button onClick={() => deleteTransaction(item.id)}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </section>
          </>
        )}

        {view === 'stats' && (
          <div className="page-card">
            <h2 className="stats-main-title">{t.topSpending}</h2>

            {topSpending.length === 0 ? (
              <div className="empty-card no-inner-margin">{t.noRecord}</div>
            ) : (
              <div className="ranking-list">
                {topSpending.map((item, index) => {
                  const account = accounts.find(
                    (acc) => acc.id === item.accountId
                  );

                  return (
                    <div className="ranking-card" key={item.id}>
                      <div className="ranking-left">
                        <div className="ranking-number">{index + 1}</div>
                        <div className="ranking-text">
                          <p className="transaction-note">{item.note}</p>
                          <span>
                            {t[item.category]} · {account?.name || '-'}
                          </span>
                        </div>
                      </div>
                      <strong className="amount-expense">
                        RM {item.amount}
                      </strong>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {view === 'settings' && (
          <div className="settings-page">
            <h1 className="settings-main-title">{t.settings}</h1>

            <div className="settings-section-card">
              <div className="settings-block no-margin-top">
                <h3>{t.language}</h3>

                <div className="lang-segment">
                  <button
                    type="button"
                    className={`lang-segment-option ${
                      lang === 'zh' ? 'lang-segment-active' : ''
                    }`}
                    onClick={() => setLang('zh')}
                  >
                    中文
                  </button>
                  <button
                    type="button"
                    className={`lang-segment-option ${
                      lang === 'en' ? 'lang-segment-active' : ''
                    }`}
                    onClick={() => setLang('en')}
                  >
                    EN
                  </button>
                </div>
              </div>
            </div>

            <div className="settings-section-card">
              <div className="settings-block no-margin-top">
                <div className="settings-heading">
                  <h3>{t.goalSetting}</h3>
                </div>

                <div className="goal-setting-box">
                  <input
                    type="text"
                    placeholder={t.goalName}
                    value={goal.title}
                    onChange={(e) =>
                      setGoal((prev) => ({ ...prev, title: e.target.value }))
                    }
                  />
                  <input
                    type="number"
                    placeholder={t.goalAmount}
                    value={goal.targetAmount}
                    onChange={(e) =>
                      setGoal((prev) => ({
                        ...prev,
                        targetAmount: Number(e.target.value) || 0,
                      }))
                    }
                  />
                </div>
              </div>
            </div>

            <div className="settings-section-card">
              <div className="settings-block no-margin-top">
                <div className="settings-title-row">
                  <h3>{t.manageAccounts}</h3>
                  <button className="small-add-btn" onClick={addBankAccount}>
                    <Plus size={16} />
                    {t.addAccount}
                  </button>
                </div>

                <div className="account-manage-list">
                  {accountBalances.map((acc) => (
                    <div className="manage-account-card" key={acc.id}>
                      <div className="manage-account-left">
                        <div className="account-icon">
                          {accountIcons[acc.type]}
                        </div>

                        {editingAccountId === acc.id ? (
                          <input
                            className="account-name-input"
                            value={acc.name}
                            onChange={(e) =>
                              renameAccount(acc.id, e.target.value)
                            }
                          />
                        ) : (
                          <div className="manage-account-text">
                            <p className="transaction-note">{acc.name}</p>
                            <span>RM {acc.balance.toLocaleString()}</span>
                          </div>
                        )}
                      </div>

                      <div className="manage-account-actions">
                        <button
                          onClick={() =>
                            setEditingAccountId(
                              editingAccountId === acc.id ? null : acc.id
                            )
                          }
                        >
                          {editingAccountId === acc.id ? (
                            <X size={16} />
                          ) : (
                            <Pencil size={16} />
                          )}
                        </button>
                        <button onClick={() => deleteAccount(acc.id)}>
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <nav className="bottom-nav">
        <button
          className={view === 'home' ? 'nav-active' : ''}
          onClick={() => setView('home')}
        >
          <Wallet size={22} />
          <span>{t.home}</span>
        </button>
        <button
          className={view === 'stats' ? 'nav-active' : ''}
          onClick={() => setView('stats')}
        >
          <BarChart3 size={22} />
          <span>{t.stats}</span>
        </button>
        <button
          className={view === 'settings' ? 'nav-active' : ''}
          onClick={() => setView('settings')}
        >
          <Settings size={22} />
          <span>{t.settings}</span>
        </button>
      </nav>

      {view !== 'settings' && (
        <button className="fab" onClick={openModal}>
          <Plus size={26} />
        </button>
      )}

      {isModalOpen && (
        <div className="modal-overlay">
          <form className="modal-sheet" onSubmit={handleAdd}>
            <div className="modal-header">
              <h2>{t.add}</h2>
              <button
                type="button"
                className="close-btn icon-close-btn"
                onClick={() => setIsModalOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            <select
              value={form.type}
              onChange={(e) =>
                setForm({ ...form, type: e.target.value as RecordType })
              }
            >
              <option value="expense">{t.expense}</option>
              <option value="income">{t.income}</option>
            </select>

            <select
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value as Category })
              }
            >
              <option value="food">{t.food}</option>
              <option value="shopping">{t.shopping}</option>
              <option value="transport">{t.transport}</option>
              <option value="housing">{t.housing}</option>
              <option value="entertainment">{t.entertainment}</option>
              <option value="digital">{t.digital}</option>
              <option value="salary">{t.salary}</option>
            </select>

            <select
              value={form.accountId}
              onChange={(e) => setForm({ ...form, accountId: e.target.value })}
            >
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>

            <input
              type="number"
              placeholder={t.amount}
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />

            <input
              type="text"
              placeholder={t.note}
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />

            <div className="modal-actions">
              <button
                type="button"
                className="secondary-btn centered-btn"
                onClick={() => setIsModalOpen(false)}
              >
                {t.close}
              </button>
              <button type="submit" className="save-btn centered-btn">
                {t.save}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function emptySafe(value: string, fallback: string) {
  return value.trim() === '' ? fallback : value;
}
