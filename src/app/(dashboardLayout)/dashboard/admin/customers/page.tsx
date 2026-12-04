
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Users,
  UserCheck,
  UserX,
  ShieldAlert,
  Eye,
  X,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  CreditCard,
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowLeftRight,
  Ban,
  CheckCircle2,
  AlertTriangle,
  Wallet,
} from "lucide-react";

type CustomerStatus = "Active" | "Inactive" | "Blocked";

type Transaction = {
  id: string;
  type: "Deposit" | "Withdrawal" | "Transfer";
  amount: string;
  date: string;
  status: "Completed" | "Pending" | "Failed";
};

type Customer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  accountNumber: string;
  accountType: string;
  balance: string;
  address: string;
  dateJoined: string;
  status: CustomerStatus;
  transactions: Transaction[];
};

const initialCustomers: Customer[] = [
  {
    id: "CUS-2026-001",
    name: "Sarah Johnson",
    email: "sarah.johnson@email.com",
    phone: "+880 1712-345678",
    accountNumber: "**** **** 4521",
    accountType: "Savings",
    balance: "৳ 245,000",
    address: "Dhanmondi, Dhaka, Bangladesh",
    dateJoined: "Jan 12, 2026",
    status: "Active",
    transactions: [
      { id: "TXN-0148", type: "Deposit", amount: "৳ 45,000", date: "Nov 22, 2026", status: "Completed" },
      { id: "TXN-0132", type: "Withdrawal", amount: "৳ 12,000", date: "Nov 18, 2026", status: "Completed" },
      { id: "TXN-0115", type: "Transfer", amount: "৳ 28,000", date: "Nov 15, 2026", status: "Completed" },
    ],
  },
  {
    id: "CUS-2026-002",
    name: "Michael Chen",
    email: "michael.chen@email.com",
    phone: "+880 1812-456789",
    accountNumber: "**** **** 7832",
    accountType: "Current",
    balance: "৳ 580,000",
    address: "Gulshan, Dhaka, Bangladesh",
    dateJoined: "Feb 08, 2026",
    status: "Active",
    transactions: [
      { id: "TXN-0147", type: "Withdrawal", amount: "৳ 12,500", date: "Nov 22, 2026", status: "Completed" },
      { id: "TXN-0138", type: "Deposit", amount: "৳ 80,000", date: "Nov 19, 2026", status: "Completed" },
    ],
  },
  {
    id: "CUS-2026-003",
    name: "Emma Williams",
    email: "emma.williams@email.com",
    phone: "+880 1912-567890",
    accountNumber: "**** **** 2165",
    accountType: "Savings",
    balance: "৳ 125,500",
    address: "Uttara, Dhaka, Bangladesh",
    dateJoined: "Mar 21, 2026",
    status: "Inactive",
    transactions: [
      { id: "TXN-0146", type: "Transfer", amount: "৳ 28,000", date: "Nov 21, 2026", status: "Pending" },
      { id: "TXN-0102", type: "Deposit", amount: "৳ 35,000", date: "Nov 10, 2026", status: "Completed" },
    ],
  },
  {
    id: "CUS-2026-004",
    name: "David Miller",
    email: "david.miller@email.com",
    phone: "+880 1612-678901",
    accountNumber: "**** **** 9024",
    accountType: "Business",
    balance: "৳ 1,250,000",
    address: "Banani, Dhaka, Bangladesh",
    dateJoined: "Apr 14, 2026",
    status: "Active",
    transactions: [
      { id: "TXN-0145", type: "Deposit", amount: "৳ 75,000", date: "Nov 21, 2026", status: "Completed" },
      { id: "TXN-0130", type: "Transfer", amount: "৳ 150,000", date: "Nov 17, 2026", status: "Completed" },
    ],
  },
  {
    id: "CUS-2026-005",
    name: "Olivia Brown",
    email: "olivia.brown@email.com",
    phone: "+880 1712-789012",
    accountNumber: "**** **** 6418",
    accountType: "Savings",
    balance: "৳ 89,000",
    address: "Mirpur, Dhaka, Bangladesh",
    dateJoined: "May 09, 2026",
    status: "Blocked",
    transactions: [
      { id: "TXN-0144", type: "Withdrawal", amount: "৳ 8,000", date: "Nov 20, 2026", status: "Failed" },
      { id: "TXN-0124", type: "Transfer", amount: "৳ 40,000", date: "Nov 12, 2026", status: "Completed" },
    ],
  },
  {
    id: "CUS-2026-006",
    name: "James Wilson",
    email: "james.wilson@email.com",
    phone: "+880 1812-890123",
    accountNumber: "**** **** 3356",
    accountType: "Current",
    balance: "৳ 420,000",
    address: "Mohakhali, Dhaka, Bangladesh",
    dateJoined: "Jun 17, 2026",
    status: "Active",
    transactions: [
      { id: "TXN-0143", type: "Deposit", amount: "৳ 55,000", date: "Nov 20, 2026", status: "Completed" },
      { id: "TXN-0135", type: "Withdrawal", amount: "৳ 15,000", date: "Nov 16, 2026", status: "Completed" },
    ],
  },
];

type FilterStatus = "All" | CustomerStatus;

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("All");
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [notice, setNotice] = useState("");

  const filteredCustomers = useMemo(() => {
    return customers.filter((customer) => {
      const searchValue = search.toLowerCase();

      const matchesSearch =
        customer.name.toLowerCase().includes(searchValue) ||
        customer.email.toLowerCase().includes(searchValue) ||
        customer.id.toLowerCase().includes(searchValue) ||
        customer.accountNumber.toLowerCase().includes(searchValue);

      const matchesStatus =
        filterStatus === "All" || customer.status === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [customers, search, filterStatus]);

  const activeCount = customers.filter((c) => c.status === "Active").length;
  const inactiveCount = customers.filter((c) => c.status === "Inactive").length;
  const blockedCount = customers.filter((c) => c.status === "Blocked").length;

  const updateCustomerStatus = (
    customerId: string,
    status: CustomerStatus
  ) => {
    setCustomers((previous) =>
      previous.map((customer) =>
        customer.id === customerId ? { ...customer, status } : customer
      )
    );

    setSelectedCustomer((previous) =>
      previous?.id === customerId ? { ...previous, status } : previous
    );

    const customer = customers.find((c) => c.id === customerId);

    setNotice(
      `${customer?.name ?? "Customer"} account status changed to ${status}.`
    );

    setTimeout(() => setNotice(""), 3000);
  };

  const statCards = [
    {
      label: "Total Customers",
      value: customers.length.toLocaleString(),
      icon: Users,
      color: "bg-ui-info-bg text-ui-info-fg",
    },
    {
      label: "Active Accounts",
      value: activeCount.toString(),
      icon: UserCheck,
      color: "bg-ui-success-bg text-ui-success-fg",
    },
    {
      label: "Inactive Accounts",
      value: inactiveCount.toString(),
      icon: UserX,
      color: "bg-ui-warning-bg text-ui-warning-fg",
    },
    {
      label: "Blocked Accounts",
      value: blockedCount.toString(),
      icon: ShieldAlert,
      color: "bg-ui-error-bg text-ui-error-fg",
    },
  ];

  const getStatusStyle = (status: CustomerStatus) => {
    switch (status) {
      case "Active":
        return "bg-ui-success-bg text-ui-success-fg";
      case "Inactive":
        return "bg-ui-warning-bg text-ui-warning-fg";
      case "Blocked":
        return "bg-ui-error-bg text-ui-error-fg";
    }
  };

  const getTransactionIcon = (type: Transaction["type"]) => {
    switch (type) {
      case "Deposit":
        return ArrowDownToLine;
      case "Withdrawal":
        return ArrowUpFromLine;
      case "Transfer":
        return ArrowLeftRight;
    }
  };

  return (
    <div className="min-h-screen bg-ui-page p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1600px] space-y-7">

        {/* Header */}
        <div>
          <p className="mb-1 text-sm font-semibold uppercase tracking-[0.15em] text-ui-brand">
            Administration / Customers
          </p>
          <h1 className="text-2xl font-bold text-ui-primary sm:text-3xl">
            Customer Management
          </h1>
          <p className="mt-2 text-sm text-ui-muted">
            Manage customer accounts, access, and transaction history.
          </p>
        </div>

        {/* Notice */}
        {notice && (
          <div className="flex items-center gap-3 rounded-xl border border-ui-success-border bg-ui-success-bg px-4 py-3 text-sm text-ui-success-fg">
            <CheckCircle2 size={18} />
            {notice}
          </div>
        )}

        {/* Statistics */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-ui-border bg-ui-card p-5 shadow-sm"
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
                >
                  <Icon size={21} />
                </div>
                <p className="mt-4 text-sm text-ui-muted">{stat.label}</p>
                <h2 className="mt-1 text-2xl font-bold text-ui-primary">
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </section>

        {/* Customer Table */}
        <section className="overflow-hidden rounded-2xl border border-ui-border bg-ui-card shadow-sm">
          <div className="border-b border-ui-border p-5">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-lg font-bold text-ui-primary">
                  All Customers
                </h2>
                <p className="mt-1 text-sm text-ui-muted">
                  Search and manage registered bank customers.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-ui-ink-subtle"
                  />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search customers..."
                    className="h-11 w-full rounded-xl border border-ui-input-border bg-ui-input pl-10 pr-4 text-sm text-ui-primary outline-none transition placeholder:text-ui-placeholder focus:border-ui-input-focus focus:ring-2 focus:ring-[#3F72AF]/10 sm:w-64"
                  />
                </div>

                <select
                  value={filterStatus}
                  onChange={(e) =>
                    setFilterStatus(e.target.value as FilterStatus)
                  }
                  className="h-11 rounded-xl border border-ui-input-border bg-ui-input px-4 text-sm text-ui-secondary outline-none focus:border-ui-input-focus"
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                  <option value="Blocked">Blocked</option>
                </select>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-ui-subtle">
                <tr className="text-xs uppercase tracking-wider text-ui-muted">
                  <th className="px-5 py-4 font-semibold">Customer</th>
                  <th className="px-5 py-4 font-semibold">Customer ID</th>
                  <th className="px-5 py-4 font-semibold">Account</th>
                  <th className="px-5 py-4 font-semibold">Balance</th>
                  <th className="px-5 py-4 font-semibold">Joined</th>
                  <th className="px-5 py-4 font-semibold">Status</th>
                  <th className="px-5 py-4 font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-ui-border-subtle">
                {filteredCustomers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="transition hover:bg-ui-subtle"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ui-elevated text-sm font-bold text-ui-primary">
                          {customer.name
                            .split(" ")
                            .map((part) => part[0])
                            .join("")}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-ui-primary">
                            {customer.name}
                          </p>
                          <p className="mt-0.5 text-xs text-ui-muted">
                            {customer.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm font-medium text-ui-brand">
                      {customer.id}
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-ui-primary">
                        {customer.accountNumber}
                      </p>
                      <p className="mt-0.5 text-xs text-ui-muted">
                        {customer.accountType}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-ui-primary">
                      {customer.balance}
                    </td>

                    <td className="px-5 py-4 text-sm text-ui-muted">
                      {customer.dateJoined}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(customer.status)}`}
                      >
                        {customer.status}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        type="button"
                        onClick={() => setSelectedCustomer(customer)}
                        className="flex items-center gap-2 rounded-lg border border-ui-border px-3 py-2 text-xs font-semibold text-ui-brand transition hover:bg-ui-elevated"
                      >
                        <Eye size={15} />
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredCustomers.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-12 text-center">
                      <Users
                        size={30}
                        className="mx-auto mb-3 text-ui-ink-subtle"
                      />
                      <p className="font-semibold text-ui-primary">
                        No customers found
                      </p>
                      <p className="mt-1 text-sm text-ui-muted">
                        Try changing your search or filter.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-ui-border px-5 py-4 text-xs text-ui-ink-subtle">
            Showing {filteredCustomers.length} of {customers.length} illustrative customers
          </div>
        </section>
      </div>

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ui-backdrop p-3 backdrop-blur-sm sm:p-6">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-ui-card shadow-2xl">

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-ui-border p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ui-brand">
                  Customer Information
                </p>
                <h2 className="mt-1 text-xl font-bold text-ui-primary">
                  Customer Details
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCustomer(null)}
                aria-label="Close customer details"
                className="rounded-lg p-2 text-ui-muted transition hover:bg-ui-elevated"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto p-5">
              {/* Customer Profile */}
              <div className="flex flex-col gap-4 rounded-xl bg-ui-subtle p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-ui-elevated text-lg font-bold text-ui-primary">
                    {selectedCustomer.name
                      .split(" ")
                      .map((part) => part[0])
                      .join("")}
                  </div>

                  <div>
                    <h3 className="font-bold text-ui-primary">
                      {selectedCustomer.name}
                    </h3>
                    <p className="mt-1 text-xs text-ui-muted">
                      {selectedCustomer.id}
                    </p>
                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(selectedCustomer.status)}`}
                    >
                      {selectedCustomer.status}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-ui-muted">Account Balance</p>
                  <p className="mt-1 text-xl font-bold text-ui-primary">
                    {selectedCustomer.balance}
                  </p>
                </div>
              </div>

              {/* Information */}
              <div className="mt-6">
                <h3 className="mb-4 font-bold text-ui-primary">
                  Personal Information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <InfoItem
                    icon={Mail}
                    label="Email Address"
                    value={selectedCustomer.email}
                  />
                  <InfoItem
                    icon={Phone}
                    label="Phone Number"
                    value={selectedCustomer.phone}
                  />
                  <InfoItem
                    icon={MapPin}
                    label="Address"
                    value={selectedCustomer.address}
                  />
                  <InfoItem
                    icon={CalendarDays}
                    label="Registration Date"
                    value={selectedCustomer.dateJoined}
                  />
                </div>
              </div>

              {/* Account Information */}
              <div className="mt-7">
                <h3 className="mb-4 font-bold text-ui-primary">
                  Bank Account Information
                </h3>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <InfoItem
                    icon={CreditCard}
                    label="Account Number"
                    value={selectedCustomer.accountNumber}
                  />
                  <InfoItem
                    icon={Wallet}
                    label="Account Type"
                    value={selectedCustomer.accountType}
                  />
                </div>
              </div>

              {/* Transaction History */}
              <div className="mt-7">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-bold text-ui-primary">
                    Transaction History
                  </h3>
                  <span className="text-xs text-ui-muted">
                    {selectedCustomer.transactions.length} transactions
                  </span>
                </div>

                <div className="overflow-hidden rounded-xl border border-ui-border">
                  {selectedCustomer.transactions.map((transaction, index) => {
                    const Icon = getTransactionIcon(transaction.type);

                    return (
                      <div
                        key={transaction.id}
                        className={`flex items-center justify-between gap-3 p-4 ${
                          index !== selectedCustomer.transactions.length - 1
                            ? "border-b border-ui-border"
                            : ""
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ui-info-bg text-ui-info-fg">
                            <Icon size={19} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-ui-primary">
                              {transaction.type}
                            </p>
                            <p className="mt-1 text-xs text-ui-muted">
                              {transaction.id} · {transaction.date}
                            </p>
                          </div>
                        </div>

                        <div className="shrink-0 text-right">
                          <p className="text-sm font-bold text-ui-primary">
                            {transaction.amount}
                          </p>
                          <p
                            className={`mt-1 text-xs ${
                              transaction.status === "Completed"
                                ? "text-ui-success-fg"
                                : transaction.status === "Pending"
                                  ? "text-ui-warning-fg"
                                  : "text-ui-error-fg"
                            }`}
                          >
                            {transaction.status}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Admin Actions */}
            <div className="border-t border-ui-border bg-ui-subtle p-5">
              <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ui-muted">
                <ShieldAlert size={15} />
                Administrative Actions
              </div>

              {selectedCustomer.status === "Blocked" ? (
                <button
                  type="button"
                  onClick={() =>
                    updateCustomerStatus(selectedCustomer.id, "Active")
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 sm:w-auto"
                >
                  <CheckCircle2 size={17} />
                  Unblock Account
                </button>
              ) : (
                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() =>
                      updateCustomerStatus(
                        selectedCustomer.id,
                        selectedCustomer.status === "Active"
                          ? "Inactive"
                          : "Active"
                      )
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-ui-border bg-ui-card px-4 py-3 text-sm font-semibold text-ui-primary transition hover:bg-ui-elevated"
                  >
                    {selectedCustomer.status === "Active" ? (
                      <>
                        <UserX size={17} />
                        Deactivate Account
                      </>
                    ) : (
                      <>
                        <UserCheck size={17} />
                        Activate Account
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      updateCustomerStatus(selectedCustomer.id, "Blocked")
                    }
                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-700"
                  >
                    <Ban size={17} />
                    Block Account
                  </button>
                </div>
              )}

              <div className="mt-4 flex items-start gap-2 rounded-lg bg-ui-warning-bg p-3 text-xs leading-relaxed text-ui-warning-fg">
                <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                These actions only update the local demo interface. Actual account restrictions must be enforced by the backend.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-ui-info-bg text-ui-info-fg">
        <Icon size={17} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-ui-muted">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-ui-primary">
          {value}
        </p>
      </div>
    </div>
  );
}
