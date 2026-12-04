
"use client";

import { useMemo, useState, useEffect } from "react";
import {
  Banknote,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  FileText,
  GraduationCap,
  Home,
  Info,
  Landmark,
  Plus,
  Search,
  ShieldCheck,
  Wallet,
  X,
  XCircle,
  Loader2,
} from "lucide-react";

type LoanStatus = "Pending" | "Approved" | "Rejected";

type LoanType =
  | "Personal Loan"
  | "Home Loan"
  | "Business Loan"
  | "Education Loan";

type RepaymentStatus = "Paid" | "Pending" | "Overdue";

type Repayment = {
  installment: number;
  dueDate: string;
  amount: number;
  status: RepaymentStatus;
  paidDate?: string;
};

type Loan = {
  id: string;
  type: LoanType;
  amount: number;
  interestRate: number;
  duration: number;
  monthlyInstallment: number;
  remainingBalance: number;
  paidAmount: number;
  status: LoanStatus;
  applicationDate: string;
  approvalDate?: string;
  nextDueDate?: string;
  purpose: string;
  monthlyIncome: number;
  employmentStatus: string;
  description: string;
  repayments: Repayment[];
};

const initialLoans: Loan[] = [];

const mapFrontendTypeToBackend = (type: string): "PERSONAL" | "HOME" | "BUSINESS" | "EDUCATION" | "CAR" => {
  switch (type) {
    case "Home Loan": return "HOME";
    case "Business Loan": return "BUSINESS";
    case "Education Loan": return "EDUCATION";
    case "Car Loan": return "CAR";
    case "Personal Loan":
    default:
      return "PERSONAL";
  }
};

const mapBackendTypeToFrontend = (type: string): LoanType => {
  switch (type?.toUpperCase()) {
    case "HOME": return "Home Loan";
    case "BUSINESS": return "Business Loan";
    case "EDUCATION": return "Education Loan";
    case "PERSONAL":
    default:
      return "Personal Loan";
  }
};

const mapBackendStatusToCustomerStatus = (status: string): LoanStatus => {
  switch (status?.toUpperCase()) {
    case "APPROVED":
    case "ACTIVE":
    case "COMPLETED":
      return "Approved";
    case "REJECTED":
      return "Rejected";
    case "PENDING":
    case "UNDER_REVIEW":
    case "FORWARDED_TO_ADMIN":
    default:
      return "Pending";
  }
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const loanIcons: Record<LoanType, React.ReactNode> = {
  "Personal Loan": <Wallet size={20} />,
  "Home Loan": <Home size={20} />,
  "Business Loan": <BriefcaseBusiness size={20} />,
  "Education Loan": <GraduationCap size={20} />,
};

export default function CustomerLoansPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [isLoadingLoans, setIsLoadingLoans] = useState(true);
  const [userAccounts, setUserAccounts] = useState<
    { accountNumber: string; type: string; balance: number }[]
  >([]);
  const [loadingAccounts, setLoadingAccounts] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [activeTab, setActiveTab] = useState<
    "All Loans" | "Active" | "Applications"
  >("All Loans");

  const [search, setSearch] = useState("");
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentLoan, setPaymentLoan] = useState<Loan | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [application, setApplication] = useState({
    account: "",
    type: "Personal Loan" as LoanType,
    amount: "",
    duration: "36",
    monthlyIncome: "",
    employmentStatus: "Employed",
    purpose: "",
    description: "",
  });

  const [formError, setFormError] = useState("");

  const fetchLoans = async () => {
    try {
      setIsLoadingLoans(true);
      const res = await fetch("/api/loans");
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        const mapped: Loan[] = json.data.map((item: any) => ({
          id: item.loanNumber || item._id,
          type: mapBackendTypeToFrontend(item.type),
          amount: item.amount,
          interestRate: item.interestRate || 10,
          duration: item.durationMonths || 12,
          monthlyInstallment: item.emi || 0,
          remainingBalance:
            item.remainingBalance ?? item.totalPayable ?? item.amount,
          paidAmount:
            (item.totalPayable ?? item.amount) -
            (item.remainingBalance ?? item.totalPayable ?? item.amount),
          status: mapBackendStatusToCustomerStatus(item.status),
          applicationDate: item.createdAt
            ? new Date(item.createdAt).toISOString().slice(0, 10)
            : new Date().toISOString().slice(0, 10),
          approvalDate: item.approvedAt
            ? new Date(item.approvedAt).toISOString().slice(0, 10)
            : undefined,
          nextDueDate: item.nextDueDate
            ? new Date(item.nextDueDate).toISOString().slice(0, 10)
            : undefined,
          purpose:
            item.description?.split(" - ")[0] ||
            item.description ||
            "General financing",
          monthlyIncome: item.monthlyIncome || 0,
          employmentStatus: item.employmentStatus || "Employed",
          description: item.description || "",
          repayments: Array.isArray(item.repayments) ? item.repayments : [],
        }));
        setLoans(mapped);
      }
    } catch (err) {
      console.error("Failed to load customer loans:", err);
    } finally {
      setIsLoadingLoans(false);
    }
  };

  const fetchAccounts = async () => {
    try {
      setLoadingAccounts(true);
      const res = await fetch("/api/accounts");
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setUserAccounts(json.data);
        if (json.data.length > 0) {
          setApplication((prev) =>
            prev.account ? prev : { ...prev, account: json.data[0].accountNumber }
          );
        }
      }
    } catch (err) {
      console.error("Failed to load customer accounts:", err);
    } finally {
      setLoadingAccounts(false);
    }
  };

  useEffect(() => {
    fetchLoans();
    fetchAccounts();
  }, []);

  const activeLoans = loans.filter(
    (loan) => loan.status === "Approved"
  );

  const pendingLoans = loans.filter(
    (loan) => loan.status === "Pending"
  );

  const totalBorrowed = activeLoans.reduce(
    (total, loan) => total + loan.amount,
    0
  );

  const totalRemaining = activeLoans.reduce(
    (total, loan) => total + loan.remainingBalance,
    0
  );

  const totalPaid = activeLoans.reduce(
    (total, loan) => total + loan.paidAmount,
    0
  );

  const filteredLoans = useMemo(() => {
    return loans.filter((loan) => {
      const matchesSearch =
        loan.id.toLowerCase().includes(search.toLowerCase()) ||
        loan.type.toLowerCase().includes(search.toLowerCase());

      const matchesTab =
        activeTab === "All Loans" ||
        (activeTab === "Active" && loan.status === "Approved") ||
        (activeTab === "Applications" && loan.status !== "Approved");

      return matchesSearch && matchesTab;
    });
  }, [loans, search, activeTab]);

  const updateApplication = (
    field: keyof typeof application,
    value: string
  ) => {
    setApplication((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const submitApplication = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    if (!application.account) {
      setFormError("Please select an active bank account for loan disbursement.");
      return;
    }

    const amount = Number(application.amount);
    const income = Number(application.monthlyIncome);
    const duration = Number(application.duration);

    if (!application.amount || !application.monthlyIncome) {
      setFormError("Please enter the requested amount and monthly income.");
      return;
    }

    if (amount < 10000 || amount > 50000000) {
      setFormError("Loan amount must be between ৳10,000 and ৳50,000,000.");
      return;
    }

    if (income <= 0 || !Number.isFinite(income)) {
      setFormError("Please enter a valid monthly income.");
      return;
    }

    if (!application.purpose.trim()) {
      setFormError("Please provide your loan purpose.");
      return;
    }

    const fullDescription = application.description.trim()
      ? `${application.purpose.trim()} - ${application.description.trim()}`
      : application.purpose.trim();

    try {
      setIsSubmitting(true);
      const res = await fetch("/api/loans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          account: application.account,
          type: mapFrontendTypeToBackend(application.type),
          amount,
          durationMonths: duration,
          monthlyIncome: income,
          employmentStatus: application.employmentStatus,
          description: fullDescription,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setFormError(data.error || data.message || "Failed to submit loan application.");
        return;
      }

      await fetchLoans();
      setShowApplicationModal(false);
      setApplication({
        account: userAccounts[0]?.accountNumber || "",
        type: "Personal Loan",
        amount: "",
        duration: "36",
        monthlyIncome: "",
        employmentStatus: "Employed",
        purpose: "",
        description: "",
      });
      setSuccessMessage("Your loan application has been submitted successfully.");
      setShowSuccess(true);
    } catch (err: any) {
      setFormError(err.message || "An unexpected network error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const openPayment = (loan: Loan) => {
    setPaymentLoan(loan);
    setShowPaymentModal(true);
  };

  const confirmPayment = () => {
    if (!paymentLoan) return;

    const updatedLoans = loans.map((loan) => {
      if (loan.id !== paymentLoan.id) return loan;

      const pendingInstallment = loan.repayments.find(
        (repayment) => repayment.status === "Pending"
      );

      if (!pendingInstallment) return loan;

      const updatedRepayments = loan.repayments.map((repayment) =>
        repayment.installment === pendingInstallment.installment
          ? {
              ...repayment,
              status: "Paid" as RepaymentStatus,
              paidDate: "2026-11-22",
            }
          : repayment
      );

      return {
        ...loan,
        paidAmount: loan.paidAmount + pendingInstallment.amount,
        remainingBalance: Math.max(
          0,
          loan.remainingBalance - pendingInstallment.amount
        ),
        repayments: updatedRepayments,
      };
    });

    setLoans(updatedLoans);
    setShowPaymentModal(false);
    setPaymentLoan(null);
    setSuccessMessage("Your demo installment payment was recorded.");
    setShowSuccess(true);
  };

  const nextInstallment = (loan: Loan) =>
    loan.repayments.find((repayment) => repayment.status === "Pending");

  return (
    <div className="min-h-screen bg-ui-page p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-1 text-sm font-semibold uppercase tracking-[0.15em] text-ui-brand">
              Customer Portal / Loans
            </p>
            <h1 className="text-2xl font-bold text-ui-primary sm:text-3xl">
              Loans & Financing
            </h1>
            <p className="mt-2 text-sm text-ui-muted">
              Manage your loan applications, installments, and repayments.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowApplicationModal(true)}
            className="flex items-center justify-center gap-2 rounded-xl bg-ui-btn px-5 py-3 text-sm font-semibold text-white transition hover:bg-ui-btn-hover"
          >
            <Plus size={18} />
            Apply for a Loan
          </button>
        </div>

        {/* Summary Cards */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            icon={<Landmark size={21} />}
            label="Total Borrowed"
            value={formatCurrency(totalBorrowed)}
            description="Across approved loans"
            color="blue"
          />
          <SummaryCard
            icon={<Wallet size={21} />}
            label="Remaining Balance"
            value={formatCurrency(totalRemaining)}
            description="Outstanding loan balance"
            color="amber"
          />
          <SummaryCard
            icon={<CheckCircle2 size={21} />}
            label="Total Repaid"
            value={formatCurrency(totalPaid)}
            description="Installments paid"
            color="green"
          />
          <SummaryCard
            icon={<Clock size={21} />}
            label="Pending Applications"
            value={String(pendingLoans.length)}
            description="Awaiting bank review"
            color="purple"
          />
        </section>

        {/* Active Loan Cards */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-ui-primary">
                Active Loans
              </h2>
              <p className="mt-1 text-xs text-ui-muted">
                Overview of your approved loan accounts
              </p>
            </div>
            <span className="rounded-full bg-ui-info-bg px-3 py-1.5 text-xs font-semibold text-ui-info-fg">
              {activeLoans.length} Active
            </span>
          </div>

          {activeLoans.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              {activeLoans.map((loan) => {
                const progress =
                  loan.amount > 0
                    ? Math.min(
                        100,
                        (loan.paidAmount / loan.amount) * 100
                      )
                    : 0;

                const upcoming = nextInstallment(loan);

                return (
                  <div
                    key={loan.id}
                    className="rounded-2xl border border-ui-border bg-ui-card p-5 shadow-sm sm:p-6"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-ui-info-bg p-3 text-ui-info-fg">
                          {loanIcons[loan.type]}
                        </div>
                        <div>
                          <h3 className="font-bold text-ui-primary">
                            {loan.type}
                          </h3>
                          <p className="mt-1 text-xs text-ui-ink-subtle">
                            {loan.id}
                          </p>
                        </div>
                      </div>
                      <LoanStatusBadge status={loan.status} />
                    </div>

                    <div className="mt-6 grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-ui-ink-subtle">
                          Original Amount
                        </p>
                        <p className="mt-1 text-lg font-bold text-ui-primary">
                          {formatCurrency(loan.amount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-ui-ink-subtle">
                          Remaining Balance
                        </p>
                        <p className="mt-1 text-lg font-bold text-ui-brand">
                          {formatCurrency(loan.remainingBalance)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5">
                      <div className="mb-2 flex justify-between text-xs">
                        <span className="text-ui-muted">
                          Repayment progress
                        </span>
                        <span className="font-bold text-ui-primary">
                          {progress.toFixed(0)}%
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-ui-track">
                        <div
                          className="h-full rounded-full bg-[#3F72AF] transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <div className="mt-2 flex justify-between text-xs text-ui-ink-subtle">
                        <span>Paid: {formatCurrency(loan.paidAmount)}</span>
                        <span>{loan.duration} months</span>
                      </div>
                    </div>

                    <div className="mt-5 rounded-xl bg-ui-subtle p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-xs text-ui-muted">
                            Monthly installment
                          </p>
                          <p className="mt-1 font-bold text-ui-primary">
                            {formatCurrency(loan.monthlyInstallment)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-ui-muted">
                            Next due date
                          </p>
                          <p className="mt-1 font-bold text-ui-primary">
                            {upcoming
                              ? formatDate(upcoming.dueDate)
                              : "No pending installment"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedLoan(loan)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-ui-border px-4 py-3 text-sm font-semibold text-ui-info-fg transition hover:bg-ui-elevated"
                      >
                        <FileText size={16} />
                        View Details
                      </button>

                      <button
                        type="button"
                        disabled={!upcoming}
                        onClick={() => openPayment(loan)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-ui-btn px-4 py-3 text-sm font-semibold text-white transition hover:bg-ui-btn-hover disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <CreditCard size={16} />
                        Pay Installment
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState message="You don't have any approved loans yet." />
          )}
        </section>

        {/* Loan Applications and History */}
        <section className="overflow-hidden rounded-2xl border border-ui-border bg-ui-card shadow-sm">
          <div className="border-b border-ui-border p-5 sm:p-6">
            <h2 className="font-bold text-ui-primary">
              Loan Applications & History
            </h2>
            <p className="mt-1 text-xs text-ui-ink-subtle">
              Track your submitted applications and their current status.
            </p>
          </div>

          <div className="flex flex-col gap-4 border-b border-ui-border p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex flex-wrap gap-2">
              {(["All Loans", "Active", "Applications"] as const).map(
                (tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                      activeTab === tab
                        ? "bg-ui-btn text-white"
                        : "bg-ui-subtle text-ui-muted hover:bg-ui-elevated"
                    }`}
                  >
                    {tab}
                  </button>
                )
              )}
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-ui-ink-subtle"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search loan ID or type..."
                className="w-full rounded-xl border bg-ui-input text-ui-primary placeholder:text-ui-placeholder border-ui-input-border py-2.5 pl-9 pr-4 text-sm outline-none focus:border-ui-input-focus"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[800px] text-left">
              <thead className="bg-ui-subtle">
                <tr className="text-xs uppercase tracking-wide text-ui-muted">
                  <th className="px-6 py-4 font-semibold">Loan</th>
                  <th className="px-6 py-4 font-semibold">Requested Amount</th>
                  <th className="px-6 py-4 font-semibold">Duration</th>
                  <th className="px-6 py-4 font-semibold">Application Date</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 text-right font-semibold">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-ui-border-subtle">
                {filteredLoans.length > 0 ? (
                  filteredLoans.map((loan) => (
                    <tr
                      key={loan.id}
                      className="transition hover:bg-ui-subtle"
                    >
                      <td className="px-6 py-4">
                        <p className="text-sm font-semibold text-ui-primary">
                          {loan.type}
                        </p>
                        <p className="mt-1 text-xs text-ui-ink-subtle">
                          {loan.id}
                        </p>
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold text-ui-primary">
                        {formatCurrency(loan.amount)}
                      </td>
                      <td className="px-6 py-4 text-sm text-ui-muted">
                        {loan.duration} months
                      </td>
                      <td className="px-6 py-4 text-sm text-ui-muted">
                        {formatDate(loan.applicationDate)}
                      </td>
                      <td className="px-6 py-4">
                        <LoanStatusBadge status={loan.status} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedLoan(loan)}
                          className="rounded-lg border border-ui-border px-3 py-2 text-xs font-semibold text-ui-info-fg transition hover:bg-ui-elevated"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center">
                      <FileText
                        size={32}
                        className="mx-auto text-ui-ink-subtle"
                      />
                      <p className="mt-3 text-sm font-semibold text-ui-primary">
                        No matching loan records
                      </p>
                      <p className="mt-1 text-xs text-ui-ink-subtle">
                        Try a different search or tab.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <div className="flex items-start gap-3 rounded-xl border border-ui-info-border bg-ui-info-bg p-4">
          <Info size={18} className="mt-0.5 shrink-0 text-ui-brand" />
          <p className="text-xs leading-5 text-ui-secondary">
            Loan applications, approval statuses, and repayment schedules on this page are connected to Trustora Bank&apos;s real-time financial ledger. All applications undergo official staff verification and administrative review.
          </p>
        </div>
      </div>

      {/* Apply for Loan Modal */}
      {showApplicationModal && (
        <Modal
          title="Apply for a Loan"
          subtitle="Complete the information below to submit a loan application."
          onClose={() => {
            setShowApplicationModal(false);
            setFormError("");
          }}
        >
          <form onSubmit={submitApplication} className="space-y-4">
            <div>
              <FormLabel>Disbursement Bank Account</FormLabel>
              {loadingAccounts ? (
                <div className="flex items-center gap-2 rounded-xl border border-ui-border bg-ui-subtle px-4 py-3 text-xs text-ui-muted">
                  <Loader2 size={15} className="animate-spin text-ui-brand" />
                  Loading your accounts...
                </div>
              ) : userAccounts.length === 0 ? (
                <div className="rounded-xl border border-ui-warning-border bg-ui-warning-bg p-3 text-xs text-ui-warning-fg">
                  No active bank accounts found. You need an active bank account with Trustora Bank to receive loan disbursement.
                </div>
              ) : (
                <select
                  value={application.account}
                  onChange={(event) =>
                    updateApplication("account", event.target.value)
                  }
                  className="form-input"
                  required
                >
                  {userAccounts.map((acc) => (
                    <option key={acc.accountNumber} value={acc.accountNumber}>
                      {acc.accountNumber} ({acc.type} - ৳{acc.balance.toLocaleString()})
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div>
              <FormLabel>Loan Type</FormLabel>
              <select
                value={application.type}
                onChange={(event) =>
                  updateApplication("type", event.target.value)
                }
                className="form-input"
              >
                <option>Personal Loan</option>
                <option>Home Loan</option>
                <option>Business Loan</option>
                <option>Education Loan</option>
              </select>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <FormLabel>Requested Amount (BDT)</FormLabel>
                <input
                  type="number"
                  min="10000"
                  max="10000000"
                  value={application.amount}
                  onChange={(event) =>
                    updateApplication("amount", event.target.value)
                  }
                  placeholder="e.g. 500000"
                  className="form-input"
                />
              </div>

              <div>
                <FormLabel>Loan Duration</FormLabel>
                <select
                  value={application.duration}
                  onChange={(event) =>
                    updateApplication("duration", event.target.value)
                  }
                  className="form-input"
                >
                  <option value="12">12 Months</option>
                  <option value="24">24 Months</option>
                  <option value="36">36 Months</option>
                  <option value="48">48 Months</option>
                  <option value="60">60 Months</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <FormLabel>Monthly Income (BDT)</FormLabel>
                <input
                  type="number"
                  min="1"
                  value={application.monthlyIncome}
                  onChange={(event) =>
                    updateApplication("monthlyIncome", event.target.value)
                  }
                  placeholder="e.g. 85000"
                  className="form-input"
                />
              </div>

              <div>
                <FormLabel>Employment Status</FormLabel>
                <select
                  value={application.employmentStatus}
                  onChange={(event) =>
                    updateApplication("employmentStatus", event.target.value)
                  }
                  className="form-input"
                >
                  <option>Employed</option>
                  <option>Self-employed</option>
                  <option>Business Owner</option>
                  <option>Student</option>
                  <option>Other</option>
                </select>
              </div>
            </div>

            <div>
              <FormLabel>Loan Purpose</FormLabel>
              <input
                type="text"
                value={application.purpose}
                onChange={(event) =>
                  updateApplication("purpose", event.target.value)
                }
                placeholder="What do you need the loan for?"
                className="form-input"
              />
            </div>

            <div>
              <FormLabel>Additional Description</FormLabel>
              <textarea
                rows={3}
                value={application.description}
                onChange={(event) =>
                  updateApplication("description", event.target.value)
                }
                placeholder="Provide additional details about your application..."
                className="form-input resize-none"
              />
            </div>

            {formError && (
              <p className="rounded-lg bg-ui-error-bg p-3 text-xs font-medium text-ui-error-fg">
                {formError}
              </p>
            )}

            <div className="rounded-xl bg-ui-info-bg p-3">
              <p className="text-xs leading-5 text-ui-secondary">
                <ShieldCheck
                  size={15}
                  className="mr-1 inline text-ui-brand"
                />
                Your application will be submitted to the Trustora Bank review board.
                Actual approval is subject to staff verification and admin review.
              </p>
            </div>

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
              <button
                type="button"
                onClick={() => setShowApplicationModal(false)}
                className="flex-1 rounded-xl border border-ui-border px-4 py-3 text-sm font-semibold text-ui-muted hover:bg-ui-subtle"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || userAccounts.length === 0}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-ui-btn px-4 py-3 text-sm font-semibold text-white hover:bg-ui-btn-hover disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Application"
                )}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Loan Details Modal */}
      {selectedLoan && (
        <Modal
          title="Loan Details"
          subtitle={`${selectedLoan.id} · ${selectedLoan.type}`}
          onClose={() => setSelectedLoan(null)}
        >
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-ui-subtle p-4">
              <div>
                <p className="text-xs text-ui-muted">Requested Amount</p>
                <p className="mt-1 text-xl font-bold text-ui-primary">
                  {formatCurrency(selectedLoan.amount)}
                </p>
              </div>
              <LoanStatusBadge status={selectedLoan.status} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <DetailItem
                label="Interest Rate"
                value={`${selectedLoan.interestRate}%`}
              />
              <DetailItem
                label="Duration"
                value={`${selectedLoan.duration} months`}
              />
              <DetailItem
                label="Monthly Installment"
                value={
                  selectedLoan.monthlyInstallment
                    ? formatCurrency(selectedLoan.monthlyInstallment)
                    : "Not determined"
                }
              />
              <DetailItem
                label="Remaining Balance"
                value={
                  selectedLoan.status === "Approved"
                    ? formatCurrency(selectedLoan.remainingBalance)
                    : "Not applicable"
                }
              />
              <DetailItem
                label="Application Date"
                value={formatDate(selectedLoan.applicationDate)}
              />
              <DetailItem
                label="Approval Date"
                value={
                  selectedLoan.approvalDate
                    ? formatDate(selectedLoan.approvalDate)
                    : "Not approved"
                }
              />
              <DetailItem
                label="Monthly Income"
                value={formatCurrency(selectedLoan.monthlyIncome)}
              />
              <DetailItem
                label="Employment"
                value={selectedLoan.employmentStatus}
              />
            </div>

            <div>
              <p className="mb-1 text-xs font-semibold text-ui-muted">
                Loan Purpose
              </p>
              <p className="text-sm text-ui-primary">
                {selectedLoan.purpose}
              </p>
            </div>

            <div>
              <p className="mb-1 text-xs font-semibold text-ui-muted">
                Description
              </p>
              <p className="text-sm leading-6 text-ui-secondary">
                {selectedLoan.description}
              </p>
            </div>

            {selectedLoan.status === "Approved" && (
              <>
                <div className="border-t border-ui-border pt-5">
                  <h3 className="font-bold text-ui-primary">
                    Repayment Schedule
                  </h3>
                  <p className="mt-1 text-xs text-ui-ink-subtle">
                    Installment dates and payment status
                  </p>
                </div>

                <div className="max-h-64 space-y-2 overflow-y-auto">
                  {selectedLoan.repayments.length > 0 ? (
                    selectedLoan.repayments.map((repayment) => (
                      <div
                        key={repayment.installment}
                        className="flex items-center justify-between gap-3 rounded-xl border border-ui-border p-3"
                      >
                        <div>
                          <p className="text-sm font-semibold text-ui-primary">
                            Installment #{repayment.installment}
                          </p>
                          <p className="mt-1 text-xs text-ui-ink-subtle">
                            Due {formatDate(repayment.dueDate)}
                          </p>
                          {repayment.paidDate && (
                            <p className="mt-1 text-xs text-ui-success-fg">
                              Paid {formatDate(repayment.paidDate)}
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-ui-primary">
                            {formatCurrency(repayment.amount)}
                          </p>
                          <RepaymentBadge status={repayment.status} />
                        </div>
                      </div>
                    ))
                  ) : (
                    <EmptyState message="No repayment schedule is available." />
                  )}
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => setSelectedLoan(null)}
              className="w-full rounded-xl bg-ui-btn px-4 py-3 text-sm font-semibold text-white hover:bg-ui-btn-hover"
            >
              Close Details
            </button>
          </div>
        </Modal>
      )}

      {/* Payment Confirmation Modal */}
      {showPaymentModal && paymentLoan && (
        <Modal
          title="Confirm Installment Payment"
          subtitle="Review the installment before confirming this demo payment."
          onClose={() => setShowPaymentModal(false)}
        >
          {(() => {
            const installment = nextInstallment(paymentLoan);

            if (!installment) {
              return (
                <div className="space-y-4">
                  <p className="text-sm text-ui-muted">
                    No pending installment is available for this loan.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowPaymentModal(false)}
                    className="w-full rounded-xl bg-ui-btn px-4 py-3 text-sm font-semibold text-white"
                  >
                    Close
                  </button>
                </div>
              );
            }

            return (
              <div className="space-y-5">
                <div className="rounded-xl bg-ui-subtle p-4">
                  <div className="flex justify-between gap-3">
                    <span className="text-xs text-ui-muted">Loan ID</span>
                    <span className="text-xs font-semibold text-ui-primary">
                      {paymentLoan.id}
                    </span>
                  </div>
                  <div className="mt-3 flex justify-between gap-3">
                    <span className="text-xs text-ui-muted">
                      Installment
                    </span>
                    <span className="text-xs font-semibold text-ui-primary">
                      #{installment.installment}
                    </span>
                  </div>
                  <div className="mt-3 flex justify-between gap-3">
                    <span className="text-xs text-ui-muted">Due Date</span>
                    <span className="text-xs font-semibold text-ui-primary">
                      {formatDate(installment.dueDate)}
                    </span>
                  </div>
                  <div className="mt-4 border-t border-ui-border pt-4">
                    <p className="text-xs text-ui-muted">
                      Installment Amount
                    </p>
                    <p className="mt-1 text-2xl font-bold text-ui-primary">
                      {formatCurrency(installment.amount)}
                    </p>
                  </div>
                </div>

                <p className="text-xs leading-5 text-ui-muted">
                  This is a local demo action only. It will update the
                  illustrative repayment history on this page, not transfer
                  real funds.
                </p>

                <div className="flex flex-col-reverse gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => setShowPaymentModal(false)}
                    className="flex-1 rounded-xl border border-ui-border px-4 py-3 text-sm font-semibold text-ui-muted"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={confirmPayment}
                    className="flex-1 rounded-xl bg-ui-btn px-4 py-3 text-sm font-semibold text-white hover:bg-ui-btn-hover"
                  >
                    Confirm Demo Payment
                  </button>
                </div>
              </div>
            );
          })()}
        </Modal>
      )}

      {/* Success Message */}
      {showSuccess && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ui-backdrop p-4">
          <div className="w-full max-w-sm rounded-2xl bg-ui-card p-7 text-center shadow-2xl">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-ui-success-bg text-ui-success-fg">
              <CheckCircle2 size={30} />
            </div>
            <h3 className="mt-4 text-lg font-bold text-ui-primary">
              Successful
            </h3>
            <p className="mt-2 text-sm text-ui-muted">
              {successMessage}
            </p>
            <button
              type="button"
              onClick={() => setShowSuccess(false)}
              className="mt-6 w-full rounded-xl bg-ui-btn px-4 py-3 text-sm font-semibold text-white"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  description,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  description: string;
  color: "blue" | "green" | "amber" | "purple";
}) {
  const colors = {
    blue: "bg-ui-info-bg text-ui-info-fg",
    green: "bg-ui-success-bg text-ui-success-fg",
    amber: "bg-ui-warning-bg text-ui-warning-fg",
    purple: "bg-ui-purple-bg text-ui-purple-fg",
  };

  return (
    <div className="rounded-2xl border border-ui-border bg-ui-card p-5 shadow-sm">
      <div className={`inline-flex rounded-xl p-3 ${colors[color]}`}>
        {icon}
      </div>
      <p className="mt-4 text-sm text-ui-muted">{label}</p>
      <h3 className="mt-1 text-2xl font-bold text-ui-primary">{value}</h3>
      <p className="mt-2 text-xs text-ui-ink-subtle">{description}</p>
    </div>
  );
}

function LoanStatusBadge({ status }: { status: LoanStatus }) {
  const styles = {
    Pending: "bg-ui-warning-bg text-ui-warning-fg",
    Approved: "bg-ui-success-bg text-ui-success-fg",
    Rejected: "bg-ui-error-bg text-ui-error-fg",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${styles[status]}`}
    >
      {status === "Approved" ? (
        <CheckCircle2 size={13} />
      ) : status === "Pending" ? (
        <Clock size={13} />
      ) : (
        <XCircle size={13} />
      )}
      {status}
    </span>
  );
}

function RepaymentBadge({ status }: { status: RepaymentStatus }) {
  const styles = {
    Paid: "bg-ui-success-bg text-ui-success-fg",
    Pending: "bg-ui-warning-bg text-ui-warning-fg",
    Overdue: "bg-ui-error-bg text-ui-error-fg",
  };

  return (
    <span
      className={`mt-1 inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function FormLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="mb-2 block text-xs font-semibold text-ui-secondary">
      {children}
    </label>
  );
}

function Modal({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ui-backdrop p-4">
      <div className="my-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-ui-card shadow-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-ui-border bg-ui-card p-5">
          <div>
            <h2 className="font-bold text-ui-primary">{title}</h2>
            <p className="mt-1 text-xs text-ui-ink-subtle">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-ui-muted hover:bg-ui-elevated"
          >
            <X size={19} />
          </button>
        </div>
        <div className="p-5 sm:p-6">{children}</div>
      </div>
    </div>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-ui-subtle p-3">
      <p className="text-[11px] text-ui-ink-subtle">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-ui-primary">
        {value}
      </p>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-ui-border bg-ui-card px-5 py-12 text-center">
      <Banknote size={32} className="mx-auto text-ui-ink-subtle" />
      <p className="mt-3 text-sm font-semibold text-ui-primary">{message}</p>
    </div>
  );
}
