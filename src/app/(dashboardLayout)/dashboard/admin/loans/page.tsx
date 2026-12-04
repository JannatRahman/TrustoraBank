
"use client";

import { useMemo, useState, useEffect } from "react";
import {
  Search,
  Eye,
  CheckCircle2,
  XCircle,
  Clock,
  Wallet,
  Users,
  FileText,
  CalendarDays,
  CircleDollarSign,
  ArrowUpRight,
  X,
  History,
  ShieldCheck,
  AlertCircle,
  ChevronDown,
  Loader2,
} from "lucide-react";

type LoanStatus = "Pending" | "Approved" | "Rejected";
type LoanType = "Personal Loan" | "Home Loan" | "Business Loan" | "Education Loan";

type Repayment = {
  id: string;
  date: string;
  amount: number;
  method: string;
  status: "Paid" | "Pending" | "Overdue";
};

type Loan = {
  id: string;
  customerId: string;
  customer: string;
  email: string;
  phone: string;
  type: LoanType;
  amount: number;
  interestRate: number;
  term: number;
  monthlyPayment: number;
  purpose: string;
  applicationDate: string;
  status: LoanStatus;
  branch: string;
  employment: string;
  income: number;
  repayments: Repayment[];
};

const initialLoans: Loan[] = [];

const mapBackendStatusToAdminStatus = (status: string): LoanStatus => {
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

const mapBackendTypeToAdminType = (type: string): LoanType => {
  switch (type?.toUpperCase()) {
    case "HOME": return "Home Loan";
    case "BUSINESS": return "Business Loan";
    case "EDUCATION": return "Education Loan";
    case "PERSONAL":
    default:
      return "Personal Loan";
  }
};

const formatMoney = (amount: number) =>
  `৳${amount.toLocaleString("en-BD")}`;

const formatDate = (date: string) =>
  new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

function StatusBadge({ status }: { status: LoanStatus }) {
  const styles: Record<LoanStatus, string> = {
    Pending: "bg-ui-warning-bg text-ui-warning-fg",
    Approved: "bg-ui-success-bg text-ui-success-fg",
    Rejected: "bg-ui-error-bg text-ui-error-fg",
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${styles[status]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${
        status === "Pending"
          ? "bg-amber-500"
          : status === "Approved"
          ? "bg-emerald-500"
          : "bg-rose-500"
      }`} />
      {status}
    </span>
  );
}

function RepaymentBadge({ status }: { status: Repayment["status"] }) {
  const styles = {
    Paid: "bg-ui-success-bg text-ui-success-fg",
    Pending: "bg-ui-warning-bg text-ui-warning-fg",
    Overdue: "bg-ui-error-bg text-ui-error-fg",
  };

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${styles[status]}`}>
      {status}
    </span>
  );
}

export default function AdminLoanManagementPage() {
  const [loans, setLoans] = useState<Loan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [typeFilter, setTypeFilter] = useState("All");
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [activeTab, setActiveTab] = useState<"details" | "repayments">("details");
  const [confirmation, setConfirmation] = useState<{
    loanId: string;
    action: "Approved" | "Rejected";
  } | null>(null);
  const [notice, setNotice] = useState("");
  const [errorNotice, setErrorNotice] = useState("");
  const [isSubmittingDecision, setIsSubmittingDecision] = useState(false);

  const fetchLoans = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/loans");
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        const mapped: Loan[] = json.data.map((item: any) => ({
          id: item.loanNumber || item._id,
          customerId: item.account || "N/A",
          customer: item.applicant?.split("@")[0] || item.applicant || "Customer",
          email: item.applicant || "",
          phone: "Verified Account",
          type: mapBackendTypeToAdminType(item.type),
          amount: item.amount || 0,
          interestRate: item.interestRate || 10,
          term: item.durationMonths || 12,
          monthlyPayment: item.emi || 0,
          purpose: item.description || "General financing",
          applicationDate: item.createdAt
            ? new Date(item.createdAt).toISOString().slice(0, 10)
            : new Date().toISOString().slice(0, 10),
          status: mapBackendStatusToAdminStatus(item.status),
          branch: "Main Branch",
          employment: item.employmentStatus || "Employed",
          income: item.monthlyIncome || 0,
          repayments: Array.isArray(item.repayments) ? item.repayments : [],
        }));
        setLoans(mapped);
      }
    } catch (err) {
      console.error("Failed to load admin loans:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLoans();
  }, []);

  const filteredLoans = useMemo(() => {
    return loans.filter((loan) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        loan.customer.toLowerCase().includes(searchTerm) ||
        loan.id.toLowerCase().includes(searchTerm) ||
        loan.customerId.toLowerCase().includes(searchTerm) ||
        loan.email.toLowerCase().includes(searchTerm);

      const matchesStatus =
        statusFilter === "All" || loan.status === statusFilter;

      const matchesType =
        typeFilter === "All" || loan.type === typeFilter;

      return matchesSearch && matchesStatus && matchesType;
    });
  }, [loans, search, statusFilter, typeFilter]);

  const pendingCount = loans.filter((loan) => loan.status === "Pending").length;
  const approvedCount = loans.filter((loan) => loan.status === "Approved").length;
  const rejectedCount = loans.filter((loan) => loan.status === "Rejected").length;

  const totalLoanAmount = loans
    .filter((loan) => loan.status === "Approved")
    .reduce((total, loan) => total + loan.amount, 0);

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3500);
  };

  const handleDecision = async () => {
    if (!confirmation) return;

    const { loanId, action } = confirmation;
    setIsSubmittingDecision(true);
    setErrorNotice("");

    try {
      const res = await fetch(`/api/loans/${loanId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: action === "Approved" ? "APPROVE" : "REJECT",
          rejectionReason: action === "Rejected" ? "Declined by loan administration." : undefined,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || json.message || `Failed to ${action.toLowerCase()} loan.`);
      }

      await fetchLoans();

      if (selectedLoan?.id === loanId) {
        setSelectedLoan({ ...selectedLoan, status: action });
      }

      showNotice(`Loan application ${loanId} was ${action.toLowerCase()} successfully.`);
      setConfirmation(null);
    } catch (err: any) {
      setErrorNotice(err.message || "Failed to process loan decision.");
    } finally {
      setIsSubmittingDecision(false);
    }
  };

  const openDetails = (loan: Loan) => {
    setSelectedLoan(loan);
    setActiveTab("details");
  };

  return (
    <div className="min-h-screen bg-ui-page p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-1 text-sm font-semibold uppercase tracking-[0.15em] text-ui-brand">
              Administration / Loan Management
            </p>
            <h1 className="text-2xl font-bold text-ui-primary sm:text-3xl">
              Loan Management
            </h1>
            <p className="mt-2 text-sm text-ui-muted">
              Review loan applications, manage decisions, and monitor repayments.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-ui-border bg-ui-card px-4 py-3 text-sm text-ui-muted">
            <ShieldCheck size={17} className="text-ui-brand" />
            Administrator Access
          </div>
        </div>

        {/* Notice */}
        {notice && (
          <div className="flex items-center gap-2 rounded-xl border border-ui-success-border bg-ui-success-bg px-4 py-3 text-sm font-medium text-ui-success-fg">
            <CheckCircle2 size={18} />
            {notice}
          </div>
        )}

        {/* Error Notice */}
        {errorNotice && (
          <div className="flex items-center gap-2 rounded-xl border border-ui-error-border bg-ui-error-bg px-4 py-3 text-sm font-medium text-ui-error-fg">
            <AlertCircle size={18} />
            {errorNotice}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-ui-border bg-ui-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ui-info-bg text-ui-info-fg">
                <FileText size={21} />
              </div>
              <span className="text-xs font-medium text-ui-ink-subtle">All applications</span>
            </div>
            <p className="mt-5 text-2xl font-bold text-ui-primary">{loans.length}</p>
            <p className="mt-1 text-sm text-ui-muted">Total Applications</p>
          </div>

          <div className="rounded-2xl border border-ui-border bg-ui-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ui-warning-bg text-ui-warning-fg">
                <Clock size={21} />
              </div>
              <span className="text-xs font-medium text-ui-warning-fg">Needs review</span>
            </div>
            <p className="mt-5 text-2xl font-bold text-ui-primary">{pendingCount}</p>
            <p className="mt-1 text-sm text-ui-muted">Pending Applications</p>
          </div>

          <div className="rounded-2xl border border-ui-border bg-ui-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ui-success-bg text-ui-success-fg">
                <CheckCircle2 size={21} />
              </div>
              <span className="text-xs font-medium text-ui-success-fg">Accepted</span>
            </div>
            <p className="mt-5 text-2xl font-bold text-ui-primary">{approvedCount}</p>
            <p className="mt-1 text-sm text-ui-muted">Approved Loans</p>
          </div>

          <div className="rounded-2xl border border-ui-border bg-ui-card p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-ui-indigo-bg text-ui-indigo-fg">
                <Wallet size={21} />
              </div>
              <span className="text-xs font-medium text-ui-ink-subtle">Approved amount</span>
            </div>
            <p className="mt-5 text-2xl font-bold text-ui-primary">
              {formatMoney(totalLoanAmount)}
            </p>
            <p className="mt-1 text-sm text-ui-muted">Total Approved Value</p>
          </div>
        </div>

        {/* Loan Applications */}
        <section className="overflow-hidden rounded-2xl border border-ui-border bg-ui-card shadow-sm">
          <div className="border-b border-ui-border p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="text-lg font-bold text-ui-primary">
                  Loan Applications
                </h2>
                <p className="mt-1 text-xs text-ui-muted">
                  Review and manage customer loan requests.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative">
                  <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-ui-ink-subtle" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search customer or loan ID..."
                    className="h-11 w-full rounded-xl border border-ui-input-border bg-ui-input pl-10 pr-4 text-sm text-ui-primary outline-none focus:border-ui-input-focus sm:w-64"
                  />
                </div>

                <div className="relative">
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="h-11 w-full appearance-none rounded-xl border border-ui-input-border bg-ui-input pl-4 pr-9 text-sm text-ui-primary outline-none focus:border-ui-input-focus sm:w-36"
                  >
                    <option value="All">All Status</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                  <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ui-muted" />
                </div>

                <div className="relative">
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="h-11 w-full appearance-none rounded-xl border border-ui-input-border bg-ui-input pl-4 pr-9 text-sm text-ui-primary outline-none focus:border-ui-input-focus sm:w-44"
                  >
                    <option value="All">All Loan Types</option>
                    <option value="Personal Loan">Personal</option>
                    <option value="Home Loan">Home</option>
                    <option value="Business Loan">Business</option>
                    <option value="Education Loan">Education</option>
                  </select>
                  <ChevronDown size={15} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ui-muted" />
                </div>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-ui-subtle">
                <tr className="text-xs font-semibold uppercase tracking-wider text-ui-muted">
                  <th className="px-6 py-4">Application</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Loan Type</th>
                  <th className="px-6 py-4">Loan Amount</th>
                  <th className="px-6 py-4">Application Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-ui-border">
                {isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-14 text-center">
                      <Loader2 size={30} className="mx-auto animate-spin text-ui-brand" />
                      <p className="mt-3 text-sm font-semibold text-ui-primary">
                        Loading loan applications...
                      </p>
                    </td>
                  </tr>
                ) : filteredLoans.length > 0 ? (
                  filteredLoans.map((loan) => (
                    <tr key={loan.id} className="transition hover:bg-ui-subtle">
                      <td className="px-6 py-4">
                        <p className="text-sm font-semibold text-ui-primary">{loan.id}</p>
                        <p className="mt-1 text-xs text-ui-ink-subtle">{loan.customerId}</p>
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-sm font-semibold text-ui-primary">{loan.customer}</p>
                        <p className="mt-1 text-xs text-ui-ink-subtle">{loan.email}</p>
                      </td>

                      <td className="px-6 py-4">
                        <span className="text-sm text-ui-secondary">{loan.type}</span>
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-sm font-semibold text-ui-primary">{formatMoney(loan.amount)}</p>
                        <p className="mt-1 text-xs text-ui-ink-subtle">{loan.interestRate}% interest</p>
                      </td>

                      <td className="px-6 py-4 text-sm text-ui-secondary">
                        {formatDate(loan.applicationDate)}
                      </td>

                      <td className="px-6 py-4">
                        <StatusBadge status={loan.status} />
                      </td>

                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => openDetails(loan)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-ui-border px-3 py-2 text-xs font-semibold text-ui-info-fg transition hover:border-ui-input-focus hover:bg-ui-elevated"
                        >
                          <Eye size={15} />
                          Review
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="px-6 py-14 text-center">
                      <FileText size={30} className="mx-auto text-ui-ink-subtle" />
                      <p className="mt-3 text-sm font-semibold text-ui-primary">
                        No loan applications found
                      </p>
                      <p className="mt-1 text-xs text-ui-muted">
                        Try changing your search or filters.
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col justify-between gap-2 border-t border-ui-border px-6 py-4 text-xs text-ui-muted sm:flex-row sm:items-center">
            <span>
              Showing {filteredLoans.length} of {loans.length} applications
            </span>
            <span>{rejectedCount} rejected applications</span>
          </div>
        </section>

        <p className="text-center text-xs text-ui-ink-subtle">
          Trustora Bank Administration Portal. All loan approvals and rejections are permanently recorded in the database.
        </p>
      </div>

      {/* Application Details Modal */}
      {selectedLoan && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ui-backdrop p-3 sm:p-6"
          onClick={() => setSelectedLoan(null)}
        >
          <div
            className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl bg-ui-card shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-ui-border p-5 sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ui-brand">
                  Loan Application Review
                </p>
                <h2 className="mt-1 text-xl font-bold text-ui-primary">
                  {selectedLoan.id}
                </h2>
                <div className="mt-2">
                  <StatusBadge status={selectedLoan.status} />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedLoan(null)}
                className="rounded-lg p-2 text-ui-muted transition hover:bg-ui-subtle hover:text-ui-primary"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-ui-border px-5 sm:px-6">
              <button
                type="button"
                onClick={() => setActiveTab("details")}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                  activeTab === "details"
                    ? "border-ui-input-focus text-ui-brand"
                    : "border-transparent text-ui-muted hover:text-ui-primary"
                }`}
              >
                <FileText size={16} />
                Application Details
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("repayments")}
                className={`flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                  activeTab === "repayments"
                    ? "border-ui-input-focus text-ui-brand"
                    : "border-transparent text-ui-muted hover:text-ui-primary"
                }`}
              >
                <History size={16} />
                Repayment History
              </button>
            </div>

            <div className="max-h-[65vh] overflow-y-auto p-5 sm:p-6">
              {activeTab === "details" ? (
                <div className="space-y-6">
                  {/* Loan Summary */}
                  <div className="rounded-xl bg-[#112D4E] p-5 text-white dark:border dark:border-ui-border dark:bg-[#0D1E33]">
                    <p className="text-xs text-blue-200">Requested Loan Amount</p>
                    <p className="mt-2 text-3xl font-bold">
                      {formatMoney(selectedLoan.amount)}
                    </p>
                    <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
                      <div>
                        <p className="text-xs text-blue-200">Interest Rate</p>
                        <p className="mt-1 text-sm font-semibold">{selectedLoan.interestRate}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-blue-200">Loan Term</p>
                        <p className="mt-1 text-sm font-semibold">{selectedLoan.term} months</p>
                      </div>
                      <div>
                        <p className="text-xs text-blue-200">Monthly Payment</p>
                        <p className="mt-1 text-sm font-semibold">{formatMoney(selectedLoan.monthlyPayment)}</p>
                      </div>
                    </div>
                  </div>

                  {/* Customer Information */}
                  <div>
                    <h3 className="mb-3 text-sm font-bold text-ui-primary">
                      Customer Information
                    </h3>
                    <div className="grid grid-cols-1 gap-4 rounded-xl border border-ui-border p-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-ui-ink-subtle">Full Name</p>
                        <p className="mt-1 text-sm font-semibold text-ui-primary">{selectedLoan.customer}</p>
                      </div>
                      <div>
                        <p className="text-xs text-ui-ink-subtle">Customer ID</p>
                        <p className="mt-1 text-sm font-semibold text-ui-primary">{selectedLoan.customerId}</p>
                      </div>
                      <div>
                        <p className="text-xs text-ui-ink-subtle">Email Address</p>
                        <p className="mt-1 break-all text-sm font-semibold text-ui-primary">{selectedLoan.email}</p>
                      </div>
                      <div>
                        <p className="text-xs text-ui-ink-subtle">Phone Number</p>
                        <p className="mt-1 text-sm font-semibold text-ui-primary">{selectedLoan.phone}</p>
                      </div>
                    </div>
                  </div>

                  {/* Application Information */}
                  <div>
                    <h3 className="mb-3 text-sm font-bold text-ui-primary">
                      Application Information
                    </h3>
                    <div className="grid grid-cols-1 gap-4 rounded-xl border border-ui-border p-4 sm:grid-cols-2">
                      <div>
                        <p className="text-xs text-ui-ink-subtle">Loan Type</p>
                        <p className="mt-1 text-sm font-semibold text-ui-primary">{selectedLoan.type}</p>
                      </div>
                      <div>
                        <p className="text-xs text-ui-ink-subtle">Application Date</p>
                        <p className="mt-1 text-sm font-semibold text-ui-primary">{formatDate(selectedLoan.applicationDate)}</p>
                      </div>
                      <div>
                        <p className="text-xs text-ui-ink-subtle">Employment</p>
                        <p className="mt-1 text-sm font-semibold text-ui-primary">{selectedLoan.employment}</p>
                      </div>
                      <div>
                        <p className="text-xs text-ui-ink-subtle">Monthly Income</p>
                        <p className="mt-1 text-sm font-semibold text-ui-primary">{formatMoney(selectedLoan.income)}</p>
                      </div>
                      <div className="sm:col-span-2">
                        <p className="text-xs text-ui-ink-subtle">Assigned Branch</p>
                        <p className="mt-1 text-sm font-semibold text-ui-primary">{selectedLoan.branch}</p>
                      </div>
                      <div className="sm:col-span-2">
                        <p className="text-xs text-ui-ink-subtle">Loan Purpose</p>
                        <p className="mt-1 text-sm leading-relaxed text-ui-secondary">{selectedLoan.purpose}</p>
                      </div>
                    </div>
                  </div>

                  {selectedLoan.status === "Pending" && (
                    <div className="rounded-xl border border-ui-warning-border bg-ui-warning-bg p-4">
                      <div className="flex items-start gap-2 text-ui-warning-fg">
                        <AlertCircle size={18} className="mt-0.5 shrink-0" />
                        <div>
                          <p className="text-sm font-semibold">Decision Required</p>
                          <p className="mt-1 text-xs leading-relaxed">
                            Review the customer's information and loan details before making a decision.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-ui-primary">Repayment History</h3>
                      <p className="mt-1 text-xs text-ui-muted">
                        Recorded installment payments for this loan.
                      </p>
                    </div>
                    <div className="rounded-lg bg-ui-info-bg p-2 text-ui-info-fg">
                      <History size={20} />
                    </div>
                  </div>

                  {selectedLoan.repayments.length > 0 ? (
                    <div className="overflow-x-auto rounded-xl border border-ui-border">
                      <table className="w-full min-w-[520px] text-left">
                        <thead className="bg-ui-subtle">
                          <tr className="text-xs font-semibold uppercase text-ui-muted">
                            <th className="px-4 py-3">Payment ID</th>
                            <th className="px-4 py-3">Due Date</th>
                            <th className="px-4 py-3">Amount</th>
                            <th className="px-4 py-3">Method</th>
                            <th className="px-4 py-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-ui-border">
                          {selectedLoan.repayments.map((repayment) => (
                            <tr key={repayment.id}>
                              <td className="px-4 py-4 text-xs font-semibold text-ui-primary">{repayment.id}</td>
                              <td className="px-4 py-4 text-xs text-ui-secondary">{formatDate(repayment.date)}</td>
                              <td className="px-4 py-4 text-xs font-semibold text-ui-primary">{formatMoney(repayment.amount)}</td>
                              <td className="px-4 py-4 text-xs text-ui-secondary">{repayment.method}</td>
                              <td className="px-4 py-4"><RepaymentBadge status={repayment.status} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed border-ui-border px-5 py-12 text-center">
                      <History size={30} className="mx-auto text-ui-ink-subtle" />
                      <p className="mt-3 text-sm font-semibold text-ui-primary">
                        No repayment records
                      </p>
                      <p className="mt-1 text-xs text-ui-muted">
                        No repayment history is available for this application.
                      </p>
                    </div>
                  )}

                  <div className="mt-4 rounded-xl bg-ui-subtle p-4">
                    <p className="text-xs text-ui-muted">Recorded Installments</p>
                    <p className="mt-1 text-lg font-bold text-ui-primary">
                      {selectedLoan.repayments.length}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="flex flex-col-reverse justify-between gap-3 border-t border-ui-border p-5 sm:flex-row sm:items-center sm:p-6">
              <button
                type="button"
                onClick={() => setSelectedLoan(null)}
                className="rounded-xl border border-ui-border px-5 py-2.5 text-sm font-semibold text-ui-secondary transition hover:bg-ui-subtle"
              >
                Close
              </button>

              {selectedLoan.status === "Pending" && activeTab === "details" && (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={() =>
                      setConfirmation({
                        loanId: selectedLoan.id,
                        action: "Rejected",
                      })
                    }
                    className="flex items-center justify-center gap-2 rounded-xl border border-ui-error-border px-5 py-2.5 text-sm font-semibold text-ui-error-fg transition hover:bg-ui-error-bg"
                  >
                    <XCircle size={17} />
                    Reject Application
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setConfirmation({
                        loanId: selectedLoan.id,
                        action: "Approved",
                      })
                    }
                    className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    <CheckCircle2 size={17} />
                    Approve Loan
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Decision Confirmation Modal */}
      {confirmation && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ui-backdrop p-4"
          onClick={() => setConfirmation(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-ui-card p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
              confirmation.action === "Approved"
                ? "bg-ui-success-bg text-ui-success-fg"
                : "bg-ui-error-bg text-ui-error-fg"
            }`}>
              {confirmation.action === "Approved" ? (
                <CheckCircle2 size={28} />
              ) : (
                <XCircle size={28} />
              )}
            </div>

            <h3 className="mt-4 text-center text-lg font-bold text-ui-primary">
              {confirmation.action === "Approved"
                ? "Approve Loan Application?"
                : "Reject Loan Application?"}
            </h3>

            <p className="mt-2 text-center text-sm leading-relaxed text-ui-muted">
              {confirmation.action === "Approved"
                ? "Are you sure you want to approve this loan application? This will officially record the approval in the database and advance the loan status."
                : "Are you sure you want to reject this loan application? This will record the rejection in the database."}
            </p>

            {errorNotice && (
              <p className="mt-3 rounded-xl bg-ui-error-bg p-2.5 text-center text-xs font-semibold text-ui-error-fg">
                {errorNotice}
              </p>
            )}

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                disabled={isSubmittingDecision}
                className="flex-1 rounded-xl border border-ui-border px-4 py-3 text-sm font-semibold text-ui-secondary hover:bg-ui-subtle disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDecision}
                disabled={isSubmittingDecision}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition disabled:opacity-50 ${
                  confirmation.action === "Approved"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-rose-600 hover:bg-rose-700"
                }`}
              >
                {isSubmittingDecision ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : null}
                Confirm {confirmation.action}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
