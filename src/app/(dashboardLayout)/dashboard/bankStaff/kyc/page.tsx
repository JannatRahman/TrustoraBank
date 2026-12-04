
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  X,
  FileText,
  UserRound,
  Mail,
  Phone,
} from "lucide-react";

type KYCStatus = "Pending" | "Verified" | "Needs Update";

type KYCRecord = {
  id: string;
  name: string;
  email: string;
  phone: string;
  documentType: string;
  documentNumber: string;
  submittedDate: string;
  status: KYCStatus;
};

const initialRecords: KYCRecord[] = [
  {
    id: "CUS-1001",
    name: "Sarah Johnson",
    email: "sarah@example.com",
    phone: "+880 1712-345678",
    documentType: "National ID",
    documentNumber: "•••• •••• 4582",
    submittedDate: "Nov 20, 2026",
    status: "Pending",
  },
  {
    id: "CUS-1002",
    name: "Michael Chen",
    email: "michael@example.com",
    phone: "+880 1812-456789",
    documentType: "Passport",
    documentNumber: "••••••• 8921",
    submittedDate: "Nov 19, 2026",
    status: "Verified",
  },
  {
    id: "CUS-1003",
    name: "Emma Williams",
    email: "emma@example.com",
    phone: "+880 1912-567890",
    documentType: "National ID",
    documentNumber: "•••• •••• 6721",
    submittedDate: "Nov 18, 2026",
    status: "Pending",
  },
  {
    id: "CUS-1004",
    name: "David Miller",
    email: "david@example.com",
    phone: "+880 1612-678901",
    documentType: "Driving License",
    documentNumber: "•••••• 3215",
    submittedDate: "Nov 17, 2026",
    status: "Needs Update",
  },
  {
    id: "CUS-1005",
    name: "Olivia Brown",
    email: "olivia@example.com",
    phone: "+880 1512-789012",
    documentType: "National ID",
    documentNumber: "•••• •••• 9146",
    submittedDate: "Nov 16, 2026",
    status: "Verified",
  },
  {
    id: "CUS-1006",
    name: "James Wilson",
    email: "james@example.com",
    phone: "+880 1312-890123",
    documentType: "Passport",
    documentNumber: "••••••• 7824",
    submittedDate: "Nov 15, 2026",
    status: "Pending",
  },
];

const statusStyles: Record<KYCStatus, string> = {
  Pending: "bg-ui-warning-bg text-ui-warning-fg",
  Verified: "bg-ui-success-bg text-ui-success-fg",
  "Needs Update": "bg-ui-error-bg text-ui-error-fg",
};

export default function KYCVerificationPage() {
  const [records, setRecords] = useState(initialRecords);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedRecord, setSelectedRecord] = useState<KYCRecord | null>(null);

  const filteredRecords = useMemo(() => {
    return records.filter((record) => {
      const searchMatch =
        record.name.toLowerCase().includes(search.toLowerCase()) ||
        record.email.toLowerCase().includes(search.toLowerCase()) ||
        record.id.toLowerCase().includes(search.toLowerCase());

      const statusMatch =
        filter === "All" || record.status === filter;

      return searchMatch && statusMatch;
    });
  }, [records, search, filter]);

  const pendingCount = records.filter(
    (record) => record.status === "Pending"
  ).length;

  const verifiedCount = records.filter(
    (record) => record.status === "Verified"
  ).length;

  const needsUpdateCount = records.filter(
    (record) => record.status === "Needs Update"
  ).length;

  const updateStatus = (id: string, status: KYCStatus) => {
    setRecords((previous) =>
      previous.map((record) =>
        record.id === id ? { ...record, status } : record
      )
    );

    setSelectedRecord(null);
  };

  return (
    <div className="min-h-screen bg-ui-page px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-7">

        {/* HEADER */}
        <div>
          <p className="text-sm font-medium text-ui-brand">
            BANKING STAFF / KYC VERIFICATION
          </p>

          <h1 className="mt-2 text-2xl font-bold text-ui-primary sm:text-3xl">
            KYC Verification
          </h1>

          <p className="mt-2 text-sm text-ui-muted">
            Review customer identity information and manage verification requests.
          </p>
        </div>

        {/* STATISTICS */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Applications"
            value={records.length}
            icon={<FileText size={21} />}
            iconBg="bg-ui-info-bg"
            iconColor="text-ui-brand"
          />

          <StatCard
            title="Pending Review"
            value={pendingCount}
            icon={<Clock size={21} />}
            iconBg="bg-ui-warning-bg"
            iconColor="text-ui-warning-fg"
          />

          <StatCard
            title="Verified"
            value={verifiedCount}
            icon={<CheckCircle2 size={21} />}
            iconBg="bg-ui-success-bg"
            iconColor="text-ui-success-fg"
          />

          <StatCard
            title="Needs Update"
            value={needsUpdateCount}
            icon={<AlertCircle size={21} />}
            iconBg="bg-ui-error-bg"
            iconColor="text-ui-error-fg"
          />
        </div>

        {/* KYC TABLE */}
        <section className="overflow-hidden rounded-2xl border border-ui-border bg-ui-card shadow-sm">

          {/* TABLE HEADER */}
          <div className="flex flex-col gap-4 border-b border-ui-border-subtle p-5 sm:p-6">
            <div>
              <h2 className="font-bold text-ui-primary">
                Customer Verification Requests
              </h2>
              <p className="mt-1 text-xs text-ui-muted">
                Review submitted customer identity information.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-ui-ink-subtle"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, email or customer ID..."
                  className="form-input pl-10"
                />
              </div>

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="form-input sm:w-48"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Verified">Verified</option>
                <option value="Needs Update">Needs Update</option>
              </select>
            </div>
          </div>

          {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-ui-subtle">
                <tr className="text-xs font-semibold uppercase tracking-wide text-ui-muted">
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Document Type</th>
                  <th className="px-6 py-4">Submitted Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-ui-border-subtle">
                {filteredRecords.map((record) => (
                  <tr
                    key={record.id}
                    className="transition hover:bg-ui-subtle"
                  >
                    <td className="px-6 py-4">
                      <p className="text-sm font-semibold text-ui-primary">
                        {record.name}
                      </p>
                      <p className="mt-1 text-xs text-ui-muted">
                        {record.id}
                      </p>
                      <p className="mt-1 text-xs text-ui-muted">
                        {record.email}
                      </p>
                    </td>

                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-ui-secondary">
                        {record.documentType}
                      </p>
                      <p className="mt-1 text-xs text-ui-ink-subtle">
                        {record.documentNumber}
                      </p>
                    </td>

                    <td className="px-6 py-4 text-sm text-ui-secondary">
                      {record.submittedDate}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[record.status]}`}
                      >
                        {record.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedRecord(record)}
                        className="inline-flex items-center gap-2 rounded-lg border border-ui-border px-3 py-2 text-xs font-semibold text-ui-brand transition hover:bg-ui-elevated"
                      >
                        <Eye size={15} />
                        Review
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredRecords.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-12 text-center text-sm text-ui-muted"
                    >
                      No verification requests found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-ui-border-subtle px-6 py-4">
            <p className="text-xs text-ui-muted">
              Showing {filteredRecords.length} of {records.length} applications
            </p>
          </div>
        </section>

        <p className="text-xs text-ui-ink-subtle">
          Prototype interface — customer information and verification statuses are illustrative mock data. No real identity documents are stored or verified.
        </p>
      </div>

      {/* REVIEW MODAL */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ui-backdrop p-4"
          onClick={() => setSelectedRecord(null)}
        >
          <div
            className="my-auto w-full max-w-xl rounded-2xl bg-ui-card p-6 shadow-xl sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-ui-brand">
                  KYC Review
                </p>
                <h2 className="mt-1 text-xl font-bold text-ui-primary">
                  Customer Details
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="rounded-lg p-2 text-ui-ink-subtle hover:bg-ui-elevated hover:text-ui-primary"
                aria-label="Close review"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-6 flex items-center gap-3 rounded-xl bg-ui-subtle p-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ui-elevated text-ui-brand">
                <UserRound size={23} />
              </div>

              <div>
                <h3 className="font-semibold text-ui-primary">
                  {selectedRecord.name}
                </h3>
                <p className="mt-1 text-xs text-ui-muted">
                  {selectedRecord.id}
                </p>
              </div>

              <span
                className={`ml-auto rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[selectedRecord.status]}`}
              >
                {selectedRecord.status}
              </span>
            </div>

            <div className="mt-6 space-y-4">
              <DetailRow
                icon={<Mail size={17} />}
                label="Email Address"
                value={selectedRecord.email}
              />

              <DetailRow
                icon={<Phone size={17} />}
                label="Phone Number"
                value={selectedRecord.phone}
              />

              <DetailRow
                icon={<FileText size={17} />}
                label="Document Type"
                value={selectedRecord.documentType}
              />

              <DetailRow
                icon={<ShieldCheck size={17} />}
                label="Document Number"
                value={selectedRecord.documentNumber}
              />

              <DetailRow
                icon={<Clock size={17} />}
                label="Submission Date"
                value={selectedRecord.submittedDate}
              />
            </div>

            {/* DOCUMENT PLACEHOLDER */}
            <div className="mt-6 rounded-xl border border-dashed border-ui-border bg-ui-subtle p-5 text-center">
              <FileText
                size={28}
                className="mx-auto text-ui-brand"
              />
              <p className="mt-2 text-sm font-semibold text-ui-primary">
                Identity Document Preview
              </p>
              <p className="mt-1 text-xs text-ui-muted">
                Sample placeholder — no actual document has been uploaded.
              </p>
            </div>

            {/* REVIEW ACTIONS */}
            {selectedRecord.status !== "Verified" && (
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    updateStatus(selectedRecord.id, "Needs Update")
                  }
                  className="rounded-xl border border-ui-error-border px-4 py-3 text-sm font-semibold text-ui-error-fg transition hover:bg-ui-error-bg"
                >
                  Request Resubmission
                </button>

                <button
                  type="button"
                  onClick={() =>
                    updateStatus(selectedRecord.id, "Verified")
                  }
                  className="rounded-xl bg-ui-btn-navy px-4 py-3 text-sm font-semibold text-white transition hover:bg-ui-btn-navy-hover"
                >
                  Mark as Verified
                </button>
              </div>
            )}

            {selectedRecord.status === "Verified" && (
              <div className="mt-7 rounded-xl bg-ui-success-bg p-4 text-center text-sm font-medium text-ui-success-fg">
                <CheckCircle2 size={18} className="mr-2 inline" />
                This customer's KYC is already verified.
              </div>
            )}

            <button
              type="button"
              onClick={() => setSelectedRecord(null)}
              className="mt-3 w-full rounded-xl border border-ui-border px-4 py-3 text-sm font-semibold text-ui-secondary hover:bg-ui-subtle"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  iconBg,
  iconColor,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
}) {
  return (
    <div className="rounded-2xl border border-ui-border bg-ui-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-ui-muted">{title}</p>
          <p className="mt-2 text-2xl font-bold text-ui-primary">
            {value}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${iconBg} ${iconColor}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className="rounded-lg bg-ui-info-bg p-2 text-ui-info-fg">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs text-ui-muted">{label}</p>
        <p className="mt-1 break-all text-sm font-medium text-ui-primary">
          {value}
        </p>
      </div>
    </div>
  );
}
