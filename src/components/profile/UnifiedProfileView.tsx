"use client";

import { useState, useEffect, useRef, type FormEvent, type ChangeEvent } from "react";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  ShieldCheck,
  Bell,
  Camera,
  Save,
  Trash2,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Sun,
  Moon,
  Laptop,
  Copy,
  Check,
  Shield,
  Building2,
  UserCog,
  Sparkles,
  Lock,
  BadgeCheck,
  Award,
  FileText,
  Clock,
  ArrowRight,
} from "lucide-react";
import PinManagementSection from "./PinManagementSection";
import { useTheme } from "@/components/theme/ThemeProvider";
import type { UserRole, CustomerStatus } from "@/types";

interface UserProfileData {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: CustomerStatus;
  image: string | null;
  phone?: string | null;
  address?: string | null;
  preferences?: {
    theme?: "light" | "dark" | "system";
    transactionAlerts?: boolean;
    depositUpdates?: boolean;
    withdrawalUpdates?: boolean;
    loanUpdates?: boolean;
    securityAlerts?: boolean;
    promotionalEmails?: boolean;
  } | null;
}

interface UnifiedProfileProps {
  role: UserRole;
}

export default function UnifiedProfileView({ role }: UnifiedProfileProps) {
  const { theme: currentGlobalTheme, setTheme: setGlobalTheme } = useTheme();
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  // Copy ID feedback
  const [copiedId, setCopiedId] = useState(false);

  // Preferences
  const [theme, setTheme] = useState<"light" | "dark" | "system">("light");
  const [notifications, setNotifications] = useState({
    transactionAlerts: true,
    depositUpdates: true,
    withdrawalUpdates: true,
    loanUpdates: true,
    securityAlerts: true,
    promotionalEmails: false,
  });

  // Avatar file upload & preview
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [pendingFile, setPendingFile] = useState<File | null>(null);

  // Status feedback
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/auth/me");
      const data = await res.json();

      if (data.success && data.user) {
        const u = data.user as UserProfileData;
        setProfile(u);
        setName(u.name || "");
        setPhone(u.phone || "");
        setAddress(u.address || "");
        if (u.preferences) {
          if (u.preferences.theme) {
            const hasLocalTheme =
              typeof window !== "undefined" &&
              Boolean(localStorage.getItem("trustora-theme"));
            if (!hasLocalTheme) {
              setTheme(u.preferences.theme);
              setGlobalTheme(u.preferences.theme);
            } else {
              setTheme(currentGlobalTheme);
            }
          }
          setNotifications((prev) => ({
            ...prev,
            ...u.preferences,
          }));
        }
      } else {
        setErrorMessage(data.error || "Failed to load profile.");
      }
    } catch {
      setErrorMessage("Network error loading profile. Please refresh.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const clearMessages = () => {
    setSuccessMessage(null);
    setErrorMessage(null);
  };

  // Handle personal information save
  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (!name.trim() || name.trim().length < 2) {
      setErrorMessage("Name must be at least 2 characters.");
      return;
    }

    try {
      setIsSaving(true);
      const res = await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          address: address.trim(),
          preferences: {
            theme,
            ...notifications,
          },
        }),
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        setErrorMessage(result.error || "Failed to save profile changes.");
        return;
      }

      setProfile(result.user);
      setIsEditing(false);
      setSuccessMessage("Profile information updated successfully.");
    } catch {
      setErrorMessage("Network error saving profile changes. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Avatar file selection
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    clearMessages();
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setErrorMessage("Only JPEG, PNG, or WebP images are supported.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setErrorMessage("Image file cannot exceed 2MB.");
      return;
    }

    setPendingFile(file);
    const objectUrl = URL.createObjectURL(file);
    setAvatarPreview(objectUrl);
  };

  // Confirm avatar upload
  const handleUploadAvatar = async () => {
    if (!pendingFile) return;
    clearMessages();

    try {
      setIsUploadingAvatar(true);
      const formData = new FormData();
      formData.append("file", pendingFile);

      const res = await fetch("/api/auth/me/avatar", {
        method: "POST",
        body: formData,
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        setErrorMessage(result.error || "Failed to upload avatar.");
        return;
      }

      setProfile((prev) => (prev ? { ...prev, image: result.image } : null));
      setPendingFile(null);
      setAvatarPreview(null);
      setSuccessMessage("Profile picture updated successfully.");
    } catch {
      setErrorMessage("Network error uploading profile image.");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  // Cancel avatar preview
  const handleCancelAvatar = () => {
    if (avatarPreview) {
      URL.revokeObjectURL(avatarPreview);
    }
    setAvatarPreview(null);
    setPendingFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Remove profile picture
  const handleRemoveAvatar = async () => {
    if (!confirm("Are you sure you want to remove your profile picture?")) return;
    clearMessages();

    try {
      setIsUploadingAvatar(true);
      const res = await fetch("/api/auth/me/avatar", {
        method: "DELETE",
      });

      const result = await res.json();
      if (!res.ok || !result.success) {
        setErrorMessage(result.error || "Failed to remove avatar.");
        return;
      }

      setProfile((prev) => (prev ? { ...prev, image: null } : null));
      setSuccessMessage("Profile picture removed successfully.");
    } catch {
      setErrorMessage("Network error removing avatar.");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  // Toggle notification preference
  const toggleNotification = async (key: keyof typeof notifications) => {
    const updated = {
      ...notifications,
      [key]: !notifications[key],
    };
    setNotifications(updated);

    try {
      await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preferences: {
            theme,
            ...updated,
          },
        }),
      });
      setSuccessMessage("Preference updated.");
    } catch {
      // silently keep local state
    }
  };

  // Save theme preference
  const selectTheme = async (newTheme: "light" | "dark" | "system") => {
    setTheme(newTheme);
    setGlobalTheme(newTheme);
    try {
      await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          preferences: {
            theme: newTheme,
            ...notifications,
          },
        }),
      });
      setSuccessMessage("Theme preference saved.");
    } catch {
      // silently keep local state
    }
  };

  const copyIdToClipboard = () => {
    if (!profile?.id) return;
    navigator.clipboard.writeText(profile.id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  // Role Meta Configuration
  const roleConfig = {
    customer: {
      portalTitle: "Customer Banking Portal",
      roleBadge: "Verified Bank Customer",
      badgeColor: "bg-ui-info-bg text-ui-info-fg border-ui-info-border",
      accentGrad: "from-[#112D4E] via-[#1D4168] to-[#3F72AF]",
      tagline: "Manage your personal banking profile, financial security, and notifications.",
      idLabel: "Customer Account ID",
      authorityLevel: "Standard Retail Banking Access",
      roleIcon: UserRound,
    },
    "banking-staff": {
      portalTitle: "Banking Operations Portal",
      roleBadge: "Authorized Operations Officer",
      badgeColor: "bg-ui-teal-bg text-ui-teal-fg border-ui-teal-border",
      accentGrad: "from-[#0F243A] via-[#113C5E] to-[#1E6B7B]",
      tagline: "Manage your banking staff credentials, operational clearance, and system preferences.",
      idLabel: "Staff Officer Badge ID",
      authorityLevel: "Level 2 Operational Clearance",
      roleIcon: Building2,
    },
    admin: {
      portalTitle: "Executive Administration Portal",
      roleBadge: "System Executive Administrator",
      badgeColor: "bg-ui-indigo-bg text-ui-indigo-fg border-ui-indigo-border",
      accentGrad: "from-[#091524] via-[#112D4E] to-[#4338CA]",
      tagline: "Manage platform administration credentials, master governance, and security directives.",
      idLabel: "Administrator UUID",
      authorityLevel: "Tier 1 Full Platform Superadmin",
      roleIcon: UserCog,
    },
  }[role] || {
    portalTitle: "Digital Banking Portal",
    roleBadge: "Account Holder",
    badgeColor: "bg-ui-info-bg text-ui-info-fg border-ui-info-border",
    accentGrad: "from-[#112D4E] via-[#1D4168] to-[#3F72AF]",
    tagline: "Manage your profile, preferences, and account security.",
    idLabel: "User ID",
    authorityLevel: "Standard Access",
    roleIcon: UserRound,
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 bg-ui-page-alt">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ui-info-bg text-ui-brand shadow-xs">
          <Loader2 className="animate-spin" size={24} />
        </div>
        <p className="text-sm font-medium text-ui-primary">Loading your profile...</p>
        <p className="text-xs text-ui-muted">Retrieving encrypted credentials from Trustora Core</p>
      </div>
    );
  }

  const currentImage = avatarPreview || profile?.image || null;
  const initials = profile?.name
    ? profile.name
        .split(" ")
        .filter(Boolean)
        .map((p) => p[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "TB";

  return (
    <div className="min-h-screen bg-ui-page-alt pb-12 pt-6 sm:pb-16 sm:pt-8">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6 lg:px-8">
        
        {/* Top Breadcrumb & Page Title */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ui-brand">
              <span>{roleConfig.portalTitle}</span>
              <span className="text-ui-border-strong">•</span>
              <span className="text-ui-muted">Security & Credentials</span>
            </div>
            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ui-primary sm:text-3xl">
              Profile & Account Settings
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-ui-muted">
              {roleConfig.tagline}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ui-success-border bg-ui-success-bg px-3 py-1 text-xs font-semibold text-ui-success-fg shadow-xs">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              Status: {profile?.status || "ACTIVE"}
            </span>
          </div>
        </div>

        {/* Feedback Banners */}
        {successMessage && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-ui-success-border bg-ui-success-bg p-4 text-xs sm:text-sm text-ui-success-fg shadow-xs transition animate-in fade-in slide-in-from-top-1">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 size={18} className="shrink-0 text-ui-success-fg" />
              <span className="font-medium">{successMessage}</span>
            </div>
            <button
              type="button"
              onClick={clearMessages}
              className="cursor-pointer text-xs font-semibold text-ui-success-fg hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-ui-error-border bg-ui-error-bg p-4 text-xs sm:text-sm text-ui-error-fg shadow-xs transition animate-in fade-in slide-in-from-top-1">
            <div className="flex items-center gap-2.5">
              <AlertCircle size={18} className="shrink-0 text-ui-error-fg" />
              <span className="font-medium">{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={clearMessages}
              className="cursor-pointer text-xs font-semibold text-ui-error-fg hover:underline"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Hero Profile Banner Card */}
        <section className="relative overflow-hidden rounded-3xl border border-ui-border bg-ui-card shadow-xs">
          {/* Header Gradient Backdrop */}
          <div className={`h-40 sm:h-48 md:h-52 w-full bg-gradient-to-r ${roleConfig.accentGrad} relative`}>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.18),transparent_65%)]" />
            <div className="absolute top-4 right-4 hidden sm:flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-white/20 text-xs font-medium text-white shadow-xs">
              <ShieldCheck size={14} className="text-emerald-300" />
              <span>Trustora Secure Session Verified</span>
            </div>
          </div>

          {/* Profile Card Body */}
          <div className="px-5 pb-7 sm:px-8 sm:pb-8">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
              
              {/* Left Column: Avatar + Identity Details */}
              <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 text-center sm:text-left">
                
                {/* Avatar with Camera badge */}
                <div className="relative group shrink-0 -mt-16 sm:-mt-20">
                  <div className="relative flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-gradient-to-br from-[#112D4E] to-[#3F72AF] text-3xl font-extrabold text-white shadow-lg ring-1 ring-black/5 dark:border-[#112338] dark:ring-white/10">
                    {currentImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={currentImage}
                        alt={profile?.name || "User Avatar"}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <span className="tracking-wider">{initials}</span>
                    )}

                    {/* Pending upload overlay */}
                    {pendingFile && (
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white backdrop-blur-[2px]">
                        <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-1 bg-[#3F72AF] rounded-md">Preview</span>
                      </div>
                    )}
                  </div>

                  {/* Hidden file input */}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={handleFileChange}
                  />

                  {/* Camera button trigger */}
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Upload profile photo"
                    title="Upload profile photo (JPEG, PNG, WebP up to 2MB)"
                    disabled={isUploadingAvatar}
                    className="absolute -bottom-1 -right-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border-2 border-white bg-[#3F72AF] text-white shadow-md transition duration-200 hover:bg-[#112D4E] hover:scale-105 dark:border-[#112338]"
                  >
                    <Camera size={16} />
                  </button>
                </div>

                {/* Identity Info — Clearly below banner with clean vertical stacking */}
                <div className="space-y-1.5 pt-2 sm:pt-4">
                  {/* Name + Role Badge */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ui-primary">
                      {profile?.name || "Valued User"}
                    </h2>
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${roleConfig.badgeColor}`}>
                      <BadgeCheck size={12} />
                      {roleConfig.roleBadge}
                    </span>
                  </div>

                  {/* Email address completely beneath name */}
                  <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs sm:text-sm font-medium text-ui-secondary">
                    <Mail size={13} className="shrink-0 text-ui-brand" />
                    <span>{profile?.email}</span>
                  </div>

                  {/* Identifier & Authority Badge */}
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-xs text-ui-muted">
                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-ui-border-subtle bg-ui-subtle px-2.5 py-1 font-mono text-[11px]">
                      <span className="text-ui-muted">{roleConfig.idLabel}:</span>
                      <span className="font-semibold text-ui-primary">{profile?.id?.slice(0, 12)}...</span>
                      <button
                        type="button"
                        onClick={copyIdToClipboard}
                        className="ml-1 cursor-pointer text-ui-muted hover:text-ui-brand"
                        title="Copy full identifier"
                      >
                        {copiedId ? <Check size={12} className="text-ui-success-fg" /> : <Copy size={12} />}
                      </button>
                    </div>

                    <span className="hidden sm:inline-block text-ui-border-strong">•</span>
                    <span className="text-[11px] font-medium text-ui-muted">
                      {roleConfig.authorityLevel}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons for Avatar */}
              <div className="flex flex-wrap items-center justify-center md:justify-end gap-2.5 pt-2 md:pt-0 shrink-0">
                {pendingFile ? (
                  <div className="flex items-center gap-2 rounded-2xl border border-ui-info-border bg-ui-info-bg p-1.5">
                    <button
                      type="button"
                      onClick={handleUploadAvatar}
                      disabled={isUploadingAvatar}
                      className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-ui-btn px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-ui-btn-hover disabled:opacity-50"
                    >
                      {isUploadingAvatar ? (
                        <Loader2 className="animate-spin" size={14} />
                      ) : (
                        <Save size={14} />
                      )}
                      Save Avatar
                    </button>
                    <button
                      type="button"
                      onClick={handleCancelAvatar}
                      disabled={isUploadingAvatar}
                      className="cursor-pointer rounded-xl border border-ui-border bg-ui-card px-3.5 py-2 text-xs font-semibold text-ui-secondary transition hover:bg-ui-subtle"
                    >
                      Discard
                    </button>
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-ui-border bg-ui-card px-3.5 py-2 text-xs font-semibold text-ui-primary shadow-xs transition hover:bg-ui-subtle"
                    >
                      <Camera size={14} className="text-ui-brand" />
                      Update Picture
                    </button>

                    {profile?.image && (
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        disabled={isUploadingAvatar}
                        className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-ui-error-border bg-ui-error-bg px-3 py-2 text-xs font-semibold text-ui-error-fg transition hover:opacity-85"
                        title="Remove uploaded picture"
                      >
                        <Trash2 size={13} />
                        Remove
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 2-Column Responsive Content Grid */}
        <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-3">
          
          {/* Main 2-Span Column: Personal Info & Role-Specific Sections */}
          <div className="space-y-8 xl:col-span-2">
            
            {/* 1. Personal Information Form */}
            <section className="rounded-3xl border border-ui-border bg-ui-card p-6 sm:p-7 shadow-xs">
              <div className="flex flex-col justify-between gap-4 border-b border-ui-border-subtle pb-5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ui-info-bg text-ui-brand shadow-xs">
                    <UserRound size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-ui-primary">
                      Personal Information
                    </h2>
                    <p className="mt-0.5 text-xs text-ui-muted">
                      Authoritative legal identity and verified contact channels
                    </p>
                  </div>
                </div>

                {!isEditing ? (
                  <button
                    type="button"
                    onClick={() => {
                      clearMessages();
                      setIsEditing(true);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-ui-btn px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-ui-btn-hover"
                  >
                    Edit Information
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setName(profile?.name || "");
                      setPhone(profile?.phone || "");
                      setAddress(profile?.address || "");
                    }}
                    className="cursor-pointer rounded-xl border border-ui-border bg-ui-card px-3.5 py-1.5 text-xs font-semibold text-ui-secondary transition hover:bg-ui-subtle"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <form onSubmit={handleSaveProfile} className="mt-6 space-y-6">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  
                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-ui-primary">
                      <UserRound size={13} className="text-ui-brand" />
                      Legal Full Name
                    </label>
                    <input
                      type="text"
                      disabled={!isEditing}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. John Doe"
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition outline-none placeholder:text-ui-placeholder ${
                        isEditing
                          ? "border-ui-brand bg-ui-input text-ui-primary focus:ring-2 focus:ring-[#3F72AF]/25"
                          : "border-ui-border-subtle bg-ui-disabled-bg text-ui-disabled-fg cursor-not-allowed"
                      }`}
                    />
                    <p className="text-[11px] text-ui-muted">Must match government-issued identification</p>
                  </div>

                  {/* Registered Email (read-only) */}
                  <div className="space-y-1.5">
                    <label className="flex items-center justify-between text-xs font-semibold text-ui-primary">
                      <span className="flex items-center gap-1.5">
                        <Mail size={13} className="text-ui-brand" />
                        Registered Email Address
                      </span>
                      <span className="flex items-center gap-1 text-[10px] font-normal text-ui-muted">
                        <Lock size={10} /> Read-only
                      </span>
                    </label>
                    <input
                      type="email"
                      disabled
                      value={profile?.email || ""}
                      className="w-full cursor-not-allowed rounded-xl border border-ui-border-subtle bg-ui-disabled-bg px-3.5 py-2.5 text-sm font-medium text-ui-disabled-fg"
                    />
                    <p className="text-[11px] text-ui-muted">
                      Primary login identifier (protected by security policy)
                    </p>
                  </div>

                  {/* Phone */}
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-ui-primary">
                      <Phone size={13} className="text-ui-brand" />
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      disabled={!isEditing}
                      placeholder="+880 1XXX-XXXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition outline-none placeholder:text-ui-placeholder ${
                        isEditing
                          ? "border-ui-brand bg-ui-input text-ui-primary focus:ring-2 focus:ring-[#3F72AF]/25"
                          : "border-ui-border-subtle bg-ui-disabled-bg text-ui-disabled-fg cursor-not-allowed"
                      }`}
                    />
                    <p className="text-[11px] text-ui-muted">Used for transactional notices & security verification</p>
                  </div>

                  {/* Address */}
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 text-xs font-semibold text-ui-primary">
                      <MapPin size={13} className="text-ui-brand" />
                      {role === "customer" ? "Residential Address" : "Registered Office / Address"}
                    </label>
                    <input
                      type="text"
                      disabled={!isEditing}
                      placeholder="Street, City, Postal Code"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className={`w-full rounded-xl border px-3.5 py-2.5 text-sm transition outline-none placeholder:text-ui-placeholder ${
                        isEditing
                          ? "border-ui-brand bg-ui-input text-ui-primary focus:ring-2 focus:ring-[#3F72AF]/25"
                          : "border-ui-border-subtle bg-ui-disabled-bg text-ui-disabled-fg cursor-not-allowed"
                      }`}
                    />
                    <p className="text-[11px] text-ui-muted">Official statement mailing & billing address</p>
                  </div>
                </div>

                {/* Save button toolbar */}
                {isEditing && (
                  <div className="flex items-center justify-end gap-3 border-t border-ui-border-subtle pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditing(false);
                        setName(profile?.name || "");
                        setPhone(profile?.phone || "");
                        setAddress(profile?.address || "");
                      }}
                      className="cursor-pointer rounded-xl border border-ui-border bg-ui-card px-4 py-2.5 text-xs font-semibold text-ui-secondary transition hover:bg-ui-subtle"
                    >
                      Discard Changes
                    </button>
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="flex cursor-pointer items-center gap-2 rounded-xl bg-ui-btn px-6 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-ui-btn-hover disabled:opacity-50"
                    >
                      {isSaving ? (
                        <Loader2 className="animate-spin" size={14} />
                      ) : (
                        <Save size={14} />
                      )}
                      Save Changes
                    </button>
                  </div>
                )}
              </form>
            </section>

            {/* 2. ROLE-SPECIFIC PANELS */}

            {/* Customer: Transaction PIN Security */}
            {role === "customer" && <PinManagementSection />}

            {/* Banking Staff: Operational Authority & Governance */}
            {role === "banking-staff" && (
              <section className="rounded-3xl border border-ui-teal-border bg-ui-card p-6 sm:p-7 shadow-xs">
                <div className="flex items-center gap-3 border-b border-ui-border-subtle pb-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ui-teal-bg text-ui-teal-fg shadow-xs">
                    <Building2 size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-ui-primary">
                      Banking Staff Authority & Clearance
                    </h2>
                    <p className="mt-0.5 text-xs text-ui-muted">
                      Operational assignments, compliance boundaries, and authorized workflows
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-ui-border bg-ui-subtle p-4 shadow-xs">
                    <div className="flex items-center gap-2 text-xs font-medium text-ui-teal-fg">
                      <ShieldCheck size={16} />
                      <span>Staff Clearance</span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-ui-primary">Level 2 Verification</p>
                    <p className="mt-1 text-[11px] text-ui-muted">Deposit & Withdrawal Queue Approval</p>
                  </div>

                  <div className="rounded-2xl border border-ui-border bg-ui-subtle p-4 shadow-xs">
                    <div className="flex items-center gap-2 text-xs font-medium text-ui-teal-fg">
                      <FileText size={16} />
                      <span>Loan Processing</span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-ui-primary">Review & Forward</p>
                    <p className="mt-1 text-[11px] text-ui-muted">Escalate credit checks to Admin</p>
                  </div>

                  <div className="rounded-2xl border border-ui-border bg-ui-subtle p-4 shadow-xs">
                    <div className="flex items-center gap-2 text-xs font-medium text-ui-teal-fg">
                      <Award size={16} />
                      <span>Branch Operations</span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-ui-primary">Trustora Central Operations</p>
                    <p className="mt-1 text-[11px] text-ui-muted">Active Workstation Assigned</p>
                  </div>
                </div>

                {/* Staff Invariants */}
                <div className="mt-5 rounded-2xl border border-ui-border-subtle bg-ui-subtle p-4">
                  <h4 className="text-xs font-bold text-ui-primary">Operational Compliance Invariants</h4>
                  <ul className="mt-2.5 space-y-2 text-xs text-ui-secondary">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="shrink-0 text-ui-teal-fg" />
                      <span><strong>Self-Review Restriction:</strong> Staff members are strictly prohibited from approving their own financial requests.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="shrink-0 text-ui-teal-fg" />
                      <span><strong>Dual-Control Integrity:</strong> High-value transactions and credit requests require multi-stage admin endorsement.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="shrink-0 text-ui-teal-fg" />
                      <span><strong>Audit Logging:</strong> Every request processing decision is immutably logged with timestamp and officer ID.</span>
                    </li>
                  </ul>
                </div>
              </section>
            )}

            {/* Admin: Executive Governance & Platform Invariants */}
            {role === "admin" && (
              <section className="rounded-3xl border border-ui-indigo-border bg-ui-card p-6 sm:p-7 shadow-xs">
                <div className="flex items-center gap-3 border-b border-ui-border-subtle pb-5">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ui-indigo-bg text-ui-indigo-fg shadow-xs">
                    <UserCog size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-ui-primary">
                      Executive Platform Governance
                    </h2>
                    <p className="mt-0.5 text-xs text-ui-muted">
                      Root privileges, ledger auditing, and systemic risk controls
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-ui-border bg-ui-subtle p-4 shadow-xs">
                    <div className="flex items-center gap-2 text-xs font-medium text-ui-indigo-fg">
                      <Shield size={16} />
                      <span>Administrative Scope</span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-ui-primary">Platform Superadmin</p>
                    <p className="mt-1 text-[11px] text-ui-muted">Full read/write policy execution</p>
                  </div>

                  <div className="rounded-2xl border border-ui-border bg-ui-subtle p-4 shadow-xs">
                    <div className="flex items-center gap-2 text-xs font-medium text-ui-indigo-fg">
                      <Sparkles size={16} />
                      <span>Credit Authority</span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-ui-primary">Final Loan Approvals</p>
                    <p className="mt-1 text-[11px] text-ui-muted">Disbursement & ledger commitments</p>
                  </div>

                  <div className="rounded-2xl border border-ui-border bg-ui-subtle p-4 shadow-xs">
                    <div className="flex items-center gap-2 text-xs font-medium text-ui-indigo-fg">
                      <Lock size={16} />
                      <span>Security Guard</span>
                    </div>
                    <p className="mt-2 text-sm font-bold text-ui-primary">Elevated Protection</p>
                    <p className="mt-1 text-[11px] text-ui-muted">Session isolation active</p>
                  </div>
                </div>

                {/* Admin Safeguards */}
                <div className="mt-5 rounded-2xl border border-ui-border-subtle bg-ui-subtle p-4">
                  <h4 className="text-xs font-bold text-ui-primary">Platform Governance Invariants</h4>
                  <ul className="mt-2.5 space-y-2 text-xs text-ui-secondary">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="shrink-0 text-ui-indigo-fg" />
                      <span><strong>Immutable Ledger:</strong> All balance updates execute with strict transactional consistency and database ACID compliance.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="shrink-0 text-ui-indigo-fg" />
                      <span><strong>Role-Based Access Enforcement:</strong> Route-level proxy and API middleware enforce strict session claims.</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 size={14} className="shrink-0 text-ui-indigo-fg" />
                      <span><strong>Financial Integrity:</strong> Negative balance prevention and double-entry reconciliation running continuously.</span>
                    </li>
                  </ul>
                </div>
              </section>
            )}

            {/* 3. Communication & Notification Matrix */}
            <section className="rounded-3xl border border-ui-border bg-ui-card p-6 sm:p-7 shadow-xs">
              <div className="flex items-center gap-3 border-b border-ui-border-subtle pb-5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ui-purple-bg text-ui-purple-fg shadow-xs">
                  <Bell size={20} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-ui-primary">
                    Notification & Alert Preferences
                  </h2>
                  <p className="mt-0.5 text-xs text-ui-muted">
                    Control which real-time notices and email advisories are delivered to you
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                {[
                  {
                    key: "transactionAlerts" as const,
                    title: "Financial Transaction Alerts",
                    desc: "Real-time updates whenever debits, credits, or transfers occur",
                    badge: "Instant",
                  },
                  {
                    key: "depositUpdates" as const,
                    title: "Deposit Review Updates",
                    desc: "Notifications when cash deposits are inspected, verified, and credited",
                    badge: "Operations",
                  },
                  {
                    key: "withdrawalUpdates" as const,
                    title: "Withdrawal Settlement Updates",
                    desc: "Alerts when payout requests pass staff review and reach settlement",
                    badge: "Operations",
                  },
                  {
                    key: "loanUpdates" as const,
                    title: "Loan Processing & Approvals",
                    desc: "Status updates across loan applications, review notes, and disbursements",
                    badge: "Credit",
                  },
                  {
                    key: "securityAlerts" as const,
                    title: "Security & Login Notices",
                    desc: "Immediate security alerts for new device logins, password or PIN modifications",
                    badge: "Critical",
                  },
                  {
                    key: "promotionalEmails" as const,
                    title: "Financial Insights & Product News",
                    desc: "Periodic updates on Trustora Bank savings rates, new features, and services",
                    badge: "Optional",
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-ui-border-subtle p-4 transition hover:bg-ui-subtle"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs sm:text-sm font-semibold text-ui-primary">
                          {item.title}
                        </span>
                        <span className="rounded-md bg-ui-subtle px-2 py-0.5 text-[10px] font-medium text-ui-secondary">
                          {item.badge}
                        </span>
                      </div>
                      <p className="text-xs text-ui-muted">{item.desc}</p>
                    </div>

                    <label className="relative inline-flex cursor-pointer items-center shrink-0">
                      <input
                        type="checkbox"
                        checked={notifications[item.key]}
                        onChange={() => toggleNotification(item.key)}
                        className="peer sr-only"
                      />
                      <div className="peer h-6 w-11 rounded-full bg-gray-300 dark:bg-[#233E66] after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-[#3F72AF] peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
                    </label>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column: Theme & Credentials Summary */}
          <div className="space-y-8">
            
            {/* Theme Preference */}
            <section className="rounded-3xl border border-ui-border bg-ui-card p-6 shadow-xs">
              <div className="flex items-center gap-2.5">
                <Sun size={18} className="text-ui-brand" />
                <h3 className="text-sm font-bold text-ui-primary">Interface Appearance</h3>
              </div>
              <p className="mt-1 text-xs text-ui-muted">
                Choose how Trustora Bank renders on your device
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2.5">
                {[
                  { id: "light" as const, label: "Light", icon: Sun },
                  { id: "dark" as const, label: "Dark", icon: Moon },
                  { id: "system" as const, label: "System", icon: Laptop },
                ].map((item) => {
                  const Icon = item.icon;
                  const isSelected = (currentGlobalTheme || theme) === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectTheme(item.id)}
                      className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border p-3.5 text-xs font-semibold transition ${
                        isSelected
                          ? "border-ui-brand bg-ui-info-bg text-ui-info-fg shadow-xs"
                          : "border-ui-border text-ui-secondary hover:bg-ui-subtle"
                      }`}
                    >
                      <Icon size={18} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Account Credentials & Authority Summary */}
            <section className="rounded-3xl border border-ui-border bg-ui-card p-6 shadow-xs">
              <div className="flex items-center gap-2.5">
                <ShieldCheck size={18} className="text-ui-success-fg" />
                <h3 className="text-sm font-bold text-ui-primary">Account & Authority</h3>
              </div>
              <p className="mt-1 text-xs text-ui-muted">
                Verified security status and identity tokens
              </p>

              <div className="mt-5 space-y-3.5 text-xs">
                <div className="flex items-center justify-between border-b border-ui-border-subtle pb-3">
                  <span className="text-ui-muted">System Role</span>
                  <span className="font-semibold uppercase tracking-wider text-ui-primary">
                    {profile?.role}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-ui-border-subtle pb-3">
                  <span className="text-ui-muted">Account Standing</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-ui-success-fg">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    {profile?.status || "ACTIVE"}
                  </span>
                </div>

                <div className="flex items-center justify-between border-b border-ui-border-subtle pb-3">
                  <span className="text-ui-muted">Session Security</span>
                  <span className="font-medium text-ui-secondary">Encrypted (TLS 1.3)</span>
                </div>

                <div className="flex items-center justify-between border-b border-ui-border-subtle pb-3">
                  <span className="text-ui-muted">System Clearance</span>
                  <span className="font-medium text-ui-brand">{roleConfig.authorityLevel}</span>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-ui-muted">Unique Identity</span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[11px] text-ui-secondary">
                      {profile?.id?.slice(0, 10)}...
                    </span>
                    <button
                      type="button"
                      onClick={copyIdToClipboard}
                      className="cursor-pointer text-ui-muted hover:text-ui-brand"
                      title="Copy full ID"
                    >
                      {copiedId ? <Check size={12} className="text-ui-success-fg" /> : <Copy size={12} />}
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Quick Security Tips */}
            <section className="rounded-3xl border border-ui-info-border bg-ui-info-bg p-6 shadow-xs">
              <div className="flex items-center gap-2 text-xs font-bold text-ui-primary">
                <ShieldCheck size={16} className="text-ui-brand" />
                <span>Trustora Security Commitment</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-ui-secondary">
                Trustora Bank uses industry-grade encryption, role-level proxies, and isolated transactional ledgers to safeguard your digital banking operations. Never share your credentials or PIN with anyone.
              </p>
            </section>

          </div>
        </div>

      </div>
    </div>
  );
}
