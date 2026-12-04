"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { format } from "date-fns";
import {
  CreditCard,
  Search,
  Filter,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  Copy,
  Check,
  RefreshCw,
  Download,
  ArrowLeft,
  Loader2,
  ShieldCheck,
  Zap,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  FileSpreadsheet,
  X,
  ExternalLink,
  Calendar,
  Crown,
  Lock,
  Sparkles,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth/AuthProvider";
import { subscriptionService } from "@/services/subscription.service";
import { paymentService } from "@/services/payment.service";
import { generateReceiptPdf } from "@/lib/receipt-generator";
import { SubscriptionHeaderNav } from "@/components/plans/SubscriptionHeaderNav";

export interface PaymentTransaction {
  id: string;
  order_id: string;
  user_id?: string;
  plan_id?: string;
  plan_name?: string;
  amount: number;
  base_amount?: number;
  gst_amount?: number;
  currency?: string;
  billing_cycle?: string;
  status: "success" | "pending" | "initiated" | "cancelled" | "failed" | string;
  purchased_credits?: number;
  provider_reference?: string;
  external_transaction_id?: string;
  payment_mode?: string;
  payment_gateway?: string;
  payment_url?: string;
  created_at?: string;
  updated_at?: string;
  verified_at?: string;
  failure_reason?: string;
}

// Helper to determine payment mode if not explicitly recorded
function getPaymentMode(tx: PaymentTransaction): string {
  if (tx.payment_mode) return tx.payment_mode;
  const raw = ((tx.order_id || "") + " " + (tx.provider_reference || "") + " " + (tx.payment_url || "")).toLowerCase();
  if (raw.includes("cashfree") || raw.includes("sub_") || raw.includes("mandate") || raw.includes("autopay")) {
    return "AutoPay Mandate";
  }
  if (raw.includes("upi") || raw.includes("qr") || raw.includes("vpa") || raw.includes("gpay") || raw.includes("paytm")) {
    return "UPI AutoPay / QR";
  }
  if (raw.includes("netbanking") || raw.includes("nb") || raw.includes("bank") || raw.includes("enach")) {
    return "eNACH Net Banking";
  }
  if (raw.includes("card") || raw.includes("debit") || raw.includes("credit")) {
    return "Card AutoPay Mandate";
  }
  return "AutoPay / UPI Mandate";
}

// Helper to determine payment gateway provider
function getPaymentGateway(tx: PaymentTransaction): string {
  if (tx.payment_gateway) return tx.payment_gateway;
  const raw = ((tx.order_id || "") + " " + (tx.payment_url || "")).toLowerCase();
  if (raw.includes("cashfree") || raw.includes("sub_")) {
    return "Cashfree AutoPay";
  }
  return "Cashfree Subscriptions";
}

export default function TransactionReportPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [verifyingOrderId, setVerifyingOrderId] = useState<string | null>(null);
  const [selectedTxForDetails, setSelectedTxForDetails] = useState<PaymentTransaction | null>(null);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isDownloadingReceipt, setIsDownloadingReceipt] = useState<string | null>(null);
  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const [isClosingExportDialog, setIsClosingExportDialog] = useState(false);
  const [exportSuccessFormat, setExportSuccessFormat] = useState<"csv" | "pdf" | null>(null);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "SUCCESS" | "PENDING" | "CANCELLED" | "FAILED">("ALL");
  const [paymentModeFilter, setPaymentModeFilter] = useState<string>("ALL");
  const [dateFrom, setDateFrom] = useState<string>("");
  const [dateTo, setDateTo] = useState<string>("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError(null);
      const report = await subscriptionService.getBillingReport();
      const txs: PaymentTransaction[] = report?.payment_transactions || [];
      setTransactions(txs);
    } catch (err: any) {
      console.error("Failed to load transactions", err);
      setError(err?.response?.data?.detail || "Failed to load transactions from server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleCopy = (text: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleVerifyPending = async (orderId: string) => {
    try {
      setVerifyingOrderId(orderId);
      await paymentService.verifyPayment(orderId);
      await fetchTransactions();
    } catch (err) {
      console.error("Manual verify failed", err);
    } finally {
      setVerifyingOrderId(null);
    }
  };

  const handleResetFilters = () => {
    setSearchTerm("");
    setStatusFilter("ALL");
    setPaymentModeFilter("ALL");
    setDateFrom("");
    setDateTo("");
    setCurrentPage(1);
  };

  // Filter & Search logic
  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((tx) => {
        // Status filter
        if (statusFilter !== "ALL") {
          const st = (tx.status || "").toUpperCase();
          if (statusFilter === "PENDING" && (st === "PENDING" || st === "INITIATED")) {
            // match
          } else if (statusFilter === "FAILED" && st === "FAILED") {
            // match
          } else if (statusFilter === "CANCELLED" && (st === "CANCELLED" || st === "EXPIRED")) {
            // match
          } else if (statusFilter === "SUCCESS" && st === "SUCCESS") {
            // match
          } else if (st !== statusFilter) {
            return false;
          }
        }

        // Payment Mode filter
        if (paymentModeFilter !== "ALL") {
          const mode = getPaymentMode(tx).toLowerCase();
          if (!mode.includes(paymentModeFilter.toLowerCase())) {
            return false;
          }
        }

        // Date range filter
        if (dateFrom) {
          const fromTime = new Date(dateFrom).setHours(0, 0, 0, 0);
          const txTime = tx.created_at ? new Date(tx.created_at).getTime() : 0;
          if (txTime < fromTime) return false;
        }

        if (dateTo) {
          const toTime = new Date(dateTo).setHours(23, 59, 59, 999);
          const txTime = tx.created_at ? new Date(tx.created_at).getTime() : 0;
          if (txTime > toTime) return false;
        }

        // Search term
        if (searchTerm.trim()) {
          const q = searchTerm.toLowerCase();
          const matchOrder = (tx.order_id || "").toLowerCase().includes(q);
          const matchId = (tx.id || "").toLowerCase().includes(q);
          const matchPlan = (tx.plan_name || tx.plan_id || "").toLowerCase().includes(q);
          const matchRef = (tx.provider_reference || tx.external_transaction_id || "").toLowerCase().includes(q);
          const matchMode = getPaymentMode(tx).toLowerCase().includes(q);
          return matchOrder || matchId || matchPlan || matchRef || matchMode;
        }

        return true;
      })
      .sort((a, b) => {
        const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
        const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
        return sortOrder === "desc" ? timeB - timeA : timeA - timeB;
      });
  }, [transactions, statusFilter, paymentModeFilter, dateFrom, dateTo, searchTerm, sortOrder]);

  // Pagination calculation
  const totalPages = Math.max(1, Math.ceil(filteredTransactions.length / pageSize));
  const paginatedTransactions = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTransactions.slice(start, start + pageSize);
  }, [filteredTransactions, currentPage, pageSize]);

  // Statistics calculation
  const stats = useMemo(() => {
    const successList = transactions.filter((t) => t.status === "success");
    const cancelledList = transactions.filter((t) => t.status === "cancelled");
    const failedList = transactions.filter((t) => t.status === "failed");
    const totalSpent = successList.reduce((acc, curr) => acc + (curr.amount || 0), 0);
    const totalCredits = successList.reduce((acc, curr) => acc + (curr.purchased_credits || 0), 0);

    return {
      totalCount: transactions.length,
      successCount: successList.length,
      cancelledCount: cancelledList.length,
      failedCount: failedList.length,
      totalSpent,
      totalCredits,
    };
  }, [transactions]);

  // ─────────────────────────────────────────────────────────────────────────────
  // EXPORT: Download CSV Report
  // ─────────────────────────────────────────────────────────────────────────────
  const handleExportCSV = () => {
    const headers = [
      "S.No",
      "Transaction ID",
      "Payment Reference",
      "Plan Name",
      "Amount (INR)",
      "Payment Mode",
      "Payment Gateway",
      "Transaction Date",
      "Transaction Time",
      "Payment Status",
      "Credits Purchased",
      "Failure Reason",
    ];

    const rows = filteredTransactions.map((tx, idx) => {
      const dateStr = tx.created_at ? format(new Date(tx.created_at), "yyyy-MM-dd") : "N/A";
      const timeStr = tx.created_at ? format(new Date(tx.created_at), "hh:mm:ss a") : "N/A";
      const mode = getPaymentMode(tx);
      const gateway = getPaymentGateway(tx);

      return [
        idx + 1,
        `"${tx.order_id || tx.id || ""}"`,
        `"${tx.provider_reference || tx.external_transaction_id || tx.order_id || ""}"`,
        `"${tx.plan_name || tx.plan_id || "Subscription Plan"}"`,
        (tx.amount || 0).toFixed(2),
        `"${mode}"`,
        `"${gateway}"`,
        `"${dateStr}"`,
        `"${timeStr}"`,
        `"${(tx.status || "").toUpperCase()}"`,
        tx.purchased_credits || 0,
        `"${(tx.failure_reason || "").replace(/"/g, '""')}"`,
      ].join(",");
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `DhandaGrow_AutoPay_Transactions_Report_${format(new Date(), "yyyyMMdd_HHmm")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // EXPORT: Download Full Report as PDF
  // ─────────────────────────────────────────────────────────────────────────────
  const handleExportPDF = async () => {
    try {
      setIsExportingPdf(true);
      const { default: jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");

      const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });

      // Header Branding
      doc.setFillColor(15, 16, 21);
      doc.rect(0, 0, doc.internal.pageSize.getWidth(), 80, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.setTextColor(240, 68, 155);
      doc.text("DhandaGrow AI", 40, 42);

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.setTextColor(180, 180, 190);
      doc.text("Official Subscription & AutoPay Transactions Audit Report", 40, 60);

      doc.setFontSize(9);
      doc.setTextColor(160, 160, 170);
      const generatedAt = `Generated: ${format(new Date(), "dd MMM yyyy, hh:mm a")}`;
      doc.text(generatedAt, doc.internal.pageSize.getWidth() - 40, 42, { align: "right" });
      doc.text(`Customer: ${user?.name || user?.email || "Account Holder"}`, doc.internal.pageSize.getWidth() - 40, 58, { align: "right" });

      // Summary KPI banner
      const totalFilteredSpent = filteredTransactions
        .filter((t) => t.status === "success")
        .reduce((acc, curr) => acc + (curr.amount || 0), 0);

      const summaryText = `Total Records: ${filteredTransactions.length}  |  Successful: ${
        filteredTransactions.filter((t) => t.status === "success").length
      } (₹${totalFilteredSpent.toFixed(2)})  |  Pending: ${
        filteredTransactions.filter((t) => t.status === "pending" || t.status === "initiated").length
      }  |  Failed/Cancelled: ${
        filteredTransactions.filter((t) => t.status === "failed" || t.status === "cancelled").length
      }`;

      doc.setFillColor(32, 23, 53);
      doc.roundedRect(40, 95, doc.internal.pageSize.getWidth() - 80, 26, 4, 4, "F");
      doc.setFontSize(9.5);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(255, 255, 255);
      doc.text(summaryText, 52, 112);

      // AutoTable data
      const tableRows =
        filteredTransactions.length > 0
          ? filteredTransactions.map((tx, idx) => {
              const dateStr = tx.created_at ? format(new Date(tx.created_at), "dd MMM yyyy") : "N/A";
              const timeStr = tx.created_at ? format(new Date(tx.created_at), "hh:mm a") : "N/A";
              const mode = getPaymentMode(tx);
              const gateway = getPaymentGateway(tx);

              return [
                idx + 1,
                tx.order_id || tx.id || "N/A",
                tx.plan_name || tx.plan_id || "Plan",
                `₹${(tx.amount || 0).toFixed(2)}`,
                mode,
                gateway,
                dateStr,
                timeStr,
                (tx.status || "").toUpperCase(),
                tx.purchased_credits || 0,
              ];
            })
          : [["-", "No transactions recorded", "-", "-", "-", "-", "-", "-", "-", "-"]];

      autoTable(doc, {
        startY: 135,
        head: [
          [
            "S.No",
            "Transaction ID",
            "Plan Name",
            "Amount",
            "Payment Mode",
            "Payment Gateway",
            "Date",
            "Time",
            "Status",
            "Credits",
          ],
        ],
        body: tableRows,
        theme: "striped",
        headStyles: {
          fillColor: [110, 44, 180],
          textColor: 255,
          fontStyle: "bold",
          fontSize: 8.5,
          halign: "left",
        },
        styles: {
          fontSize: 8,
          cellPadding: 5,
          valign: "middle",
          textColor: [40, 40, 40],
        },
        alternateRowStyles: {
          fillColor: [248, 248, 252],
        },
        columnStyles: {
          0: { cellWidth: 32, halign: "center" },
          1: { cellWidth: 120, fontStyle: "bold" },
          2: { cellWidth: 100 },
          3: { cellWidth: 65, halign: "right", fontStyle: "bold" },
          4: { cellWidth: 80 },
          5: { cellWidth: 110 },
          6: { cellWidth: 70 },
          7: { cellWidth: 60 },
          8: { cellWidth: 65, halign: "center" },
          9: { cellWidth: 50, halign: "center" },
        },
        didParseCell: (data) => {
          if (data.section === "body" && data.column.index === 8) {
            const raw = String(data.cell.raw);
            if (raw === "SUCCESS") {
              data.cell.styles.textColor = [16, 149, 106];
              data.cell.styles.fontStyle = "bold";
            } else if (raw === "PENDING" || raw === "INITIATED") {
              data.cell.styles.textColor = [217, 119, 6];
              data.cell.styles.fontStyle = "bold";
            } else {
              data.cell.styles.textColor = [220, 38, 38];
              data.cell.styles.fontStyle = "bold";
            }
          }
        },
      });

      // Footer disclaimer
      const pageCount = (doc as any).internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(140, 140, 150);
        doc.text(
          `Page ${i} of ${pageCount} — Finunique Small Private Limited | DhandaGrow AI (System-generated report)`,
          doc.internal.pageSize.getWidth() / 2,
          doc.internal.pageSize.getHeight() - 20,
          { align: "center" }
        );
      }

      doc.save(`DhandaGrow_AutoPay_Transaction_Report_${format(new Date(), "yyyyMMdd_HHmm")}.pdf`);
    } catch (err) {
      console.error("PDF export failed:", err);
    } finally {
      setIsExportingPdf(false);
    }
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // RECEIPT: Download Single Transaction Receipt as PDF
  // ─────────────────────────────────────────────────────────────────────────────
  const handleDownloadReceipt = async (tx: PaymentTransaction) => {
    try {
      setIsDownloadingReceipt(tx.order_id || tx.id);
      await generateReceiptPdf({
        ...tx,
        user,
      });
    } catch (err) {
      console.error("Receipt generation failed:", err);
    } finally {
      setIsDownloadingReceipt(null);
    }
  };

  const openExportDialog = () => {
    setExportSuccessFormat(null);
    setIsClosingExportDialog(false);
    setIsExportDialogOpen(true);
  };

  const closeExportDialog = () => {
    if (isClosingExportDialog) return;
    setIsClosingExportDialog(true);
    setTimeout(() => {
      setIsExportDialogOpen(false);
      setIsClosingExportDialog(false);
      setExportSuccessFormat(null);
    }, 220);
  };

  const handleSelectExportFormat = async (formatType: "csv" | "pdf") => {
    if (formatType === "csv") {
      handleExportCSV();
    } else {
      await handleExportPDF();
    }
    setExportSuccessFormat(formatType);
    setTimeout(() => {
      closeExportDialog();
    }, 450);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 py-6 animate-in fade-in duration-300 px-3 sm:px-6">
      {/* Top Breadcrumb & Header */}
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-text-muted mb-2">
            <Link href="/subscription" className="hover:text-white transition-colors flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Billing &amp; Plans</span>
            </Link>
            <span>/</span>
            <span className="text-white font-medium">Transaction &amp; AutoPay Report</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-medium tracking-tight text-white flex items-center gap-2.5">
            <CreditCard className="w-7 h-7 text-[#f0449b]" />
            <span>Transaction &amp; AutoPay Report</span>
          </h1>
          <p className="text-xs text-text-muted mt-1 font-normal">
            Real-time payment audit log and recurring AutoPay mandate settlement ledger across all plans.
          </p>
        </div>

        <SubscriptionHeaderNav
          activeTab="transactions"
          onRefresh={fetchTransactions}
          refreshing={loading}
          exportLabel="Export"
          onExport={openExportDialog}
          exporting={isExportingPdf}
        />
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* 1. Total Orders */}
        <Card className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#141728]/95 via-[#0f111c]/95 to-[#0b0d16]/95 backdrop-blur-md border border-white/10 hover:border-indigo-400/45 shadow-[0_8px_28px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.06)] hover:shadow-[0_14px_34px_rgba(99,102,241,0.2)] hover:-translate-y-1 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-indigo-500/70 via-blue-400/70 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
          <div className="pointer-events-none absolute -right-8 -top-8 w-24 h-24 rounded-full bg-indigo-500/15 blur-2xl group-hover:bg-indigo-400/25 transition-colors duration-300" />
          <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
          <CardContent className="relative p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-slate-300/90">Total Orders</span>
              <span className="w-8 h-8 rounded-xl bg-indigo-500/15 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shadow-[0_0_14px_rgba(99,102,241,0.2)] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                <FileText className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl sm:text-[26px] font-medium text-white mt-2 tracking-tight">
              {stats.totalCount}
            </div>
            <span className="text-[11px] text-slate-400 mt-1.5 block">
              Lifetime payment requests
            </span>
          </CardContent>
        </Card>

        {/* 2. Successful Payments */}
        <Card className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#101c1a]/95 via-[#0f131b]/95 to-[#0b0d16]/95 backdrop-blur-md border border-white/10 hover:border-emerald-400/45 shadow-[0_8px_28px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.06)] hover:shadow-[0_14px_34px_rgba(16,185,129,0.2)] hover:-translate-y-1 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400/80 via-teal-400/70 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
          <div className="pointer-events-none absolute -right-8 -top-8 w-24 h-24 rounded-full bg-emerald-500/15 blur-2xl group-hover:bg-emerald-400/25 transition-colors duration-300" />
          <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
          <CardContent className="relative p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-slate-300/90">Successful Payments</span>
              <span className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shadow-[0_0_14px_rgba(16,185,129,0.22)] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                <CheckCircle2 className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl sm:text-[26px] font-medium text-emerald-400 mt-2 flex items-baseline gap-1.5 tracking-tight">
              <span>{stats.successCount}</span>
              <span className="text-xs font-normal text-slate-400">
                (₹{stats.totalSpent.toLocaleString("en-IN", { minimumFractionDigits: 2 })})
              </span>
            </div>
            <span className="text-[11px] text-emerald-400/90 mt-1.5 inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
              <span>Verified &amp; active</span>
            </span>
          </CardContent>
        </Card>

        {/* 3. Purchased Credits */}
        <Card className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#19132b]/95 via-[#10111f]/95 to-[#0b0d16]/95 backdrop-blur-md border border-white/10 hover:border-purple-400/50 shadow-[0_8px_28px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.06)] hover:shadow-[0_14px_34px_rgba(192,38,211,0.24)] hover:-translate-y-1 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-purple-500/80 via-fuchsia-500/80 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
          <div className="pointer-events-none absolute -right-8 -top-8 w-24 h-24 rounded-full bg-purple-500/15 blur-2xl group-hover:bg-fuchsia-500/25 transition-colors duration-300" />
          <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
          <CardContent className="relative p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-slate-300/90">Purchased Credits</span>
              <span className="w-8 h-8 rounded-xl bg-purple-500/15 border border-purple-400/35 flex items-center justify-center text-fuchsia-400 shadow-[0_0_14px_rgba(192,38,211,0.25)] transition-transform duration-300 group-hover:scale-110 group-hover:rotate-12">
                <Zap className="w-4 h-4 fill-fuchsia-400" />
              </span>
            </div>
            <div className="text-2xl sm:text-[26px] font-medium text-fuchsia-300 mt-2 flex items-center gap-1.5 tracking-tight">
              <Zap className="w-4 h-4 fill-fuchsia-400 text-fuchsia-400" />
              <span>{stats.totalCredits}</span>
            </div>
            <span className="text-[11px] text-slate-400 mt-1.5 block">
              Total plan credits credited
            </span>
          </CardContent>
        </Card>

        {/* 4. Cancelled & Failed */}
        <Card className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#1f1714]/95 via-[#11111b]/95 to-[#0b0d16]/95 backdrop-blur-md border border-white/10 hover:border-amber-400/45 shadow-[0_8px_28px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.06)] hover:shadow-[0_14px_34px_rgba(245,158,11,0.18)] hover:-translate-y-1 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-amber-400/80 via-orange-400/70 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
          <div className="pointer-events-none absolute -right-8 -top-8 w-24 h-24 rounded-full bg-amber-500/15 blur-2xl group-hover:bg-amber-400/25 transition-colors duration-300" />
          <div className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/[0.06] to-transparent" />
          <CardContent className="relative p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-medium text-slate-300/90">Cancelled &amp; Failed</span>
              <span className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-400 shadow-[0_0_14px_rgba(245,158,11,0.2)] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">
                <AlertCircle className="w-4 h-4" />
              </span>
            </div>
            <div className="text-2xl sm:text-[26px] font-medium text-amber-400 mt-2 flex items-baseline gap-1.5 tracking-tight">
              <span>{stats.cancelledCount + stats.failedCount}</span>
              <span className="text-xs text-slate-400 font-normal">
                ({stats.cancelledCount} canc. / {stats.failedCount} fail)
              </span>
            </div>
            <span className="text-[11px] text-slate-400 mt-1.5 block">
              Zero charges deducted
            </span>
          </CardContent>
        </Card>
      </div>

      {/* Search, Filter & Date Range Controls */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#141728]/95 via-[#10121f]/95 to-[#0c0e17]/95 backdrop-blur-md p-4 sm:p-5 rounded-2xl border border-white/10 hover:border-purple-400/30 space-y-3.5 shadow-[0_12px_36px_rgba(0,0,0,0.42),inset_0_1px_0_rgba(255,255,255,0.06)] transition-all duration-300">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-indigo-500/70 via-fuchsia-500/80 to-pink-500/70 opacity-80" />
        <div className="pointer-events-none absolute -right-12 -top-12 w-36 h-36 rounded-full bg-purple-600/10 blur-3xl" />

        <div className="relative flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Search input */}
          <div className="relative flex-1 group">
            <Search className="w-4 h-4 text-slate-400 group-focus-within:text-fuchsia-400 group-focus-within:scale-110 transition-all duration-200 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by Transaction ID, Plan Name, Gateway Reference, or Mode..."
              className="w-full pl-10 pr-8 py-2.5 bg-white/[0.04] hover:bg-white/[0.065] focus:bg-white/[0.075] border border-white/10 hover:border-white/20 rounded-xl text-xs text-white placeholder-slate-400/80 focus:outline-none focus:border-fuchsia-400/70 focus:shadow-[0_0_24px_rgba(217,70,239,0.18)] transition-all duration-200"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setCurrentPage(1);
                }}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-0.5 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Status Filter Tabs */}
          <div className="flex items-center gap-1 bg-[#080911]/85 p-1 rounded-xl border border-white/10 overflow-x-auto shadow-[inset_0_1px_4px_rgba(0,0,0,0.45)]">
            {(["ALL", "SUCCESS", "PENDING", "CANCELLED", "FAILED"] as const).map((st) => {
              const isActive = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    setStatusFilter(st);
                    setCurrentPage(1);
                  }}
                  className={`group relative overflow-hidden px-3 py-1.5 rounded-lg text-xs transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] cursor-pointer whitespace-nowrap active:scale-95 ${
                    isActive
                      ? "bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] text-white shadow-[0_4px_16px_rgba(240,68,155,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] font-medium"
                      : "text-slate-300 hover:text-white hover:bg-white/[0.07] font-normal hover:-translate-y-[1px]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  />
                  <span className="relative z-10 inline-flex items-center gap-1.5">
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse shadow-[0_0_6px_rgba(255,255,255,0.9)]" />
                    )}
                    {st}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Sort Order Toggle */}
          <button
            type="button"
            onClick={() => setSortOrder(sortOrder === "desc" ? "asc" : "desc")}
            className="group relative overflow-hidden flex items-center justify-center gap-1.5 px-3.5 py-2.5 bg-white/[0.045] hover:bg-purple-500/15 border border-white/10 hover:border-purple-400/50 rounded-xl text-xs font-normal text-slate-200 hover:text-white shadow-sm hover:shadow-[0_6px_20px_rgba(168,85,247,0.22)] transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-0.5 active:scale-95 cursor-pointer shrink-0"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/15 to-transparent"
            />
            <ArrowUpDown className="relative z-10 w-3.5 h-3.5 text-fuchsia-400 transition-transform duration-300 group-hover:rotate-180" />
            <span className="relative z-10">{sortOrder === "desc" ? "Newest First" : "Oldest First"}</span>
          </button>
        </div>

        {/* Secondary Filters: Mode + Date From + Date To + Actions */}
        <div className="relative flex flex-wrap items-center gap-2.5 pt-3 border-t border-white/[0.06] text-xs">
          {/* Payment Mode Selector */}
          <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-purple-400/40 focus-within:border-fuchsia-400/60 focus-within:shadow-[0_0_16px_rgba(217,70,239,0.18)] transition-all duration-200">
            <Filter className="w-3 h-3 text-purple-400 shrink-0" />
            <span className="text-slate-400 text-[11px] font-medium whitespace-nowrap">Mode:</span>
            <select
              value={paymentModeFilter}
              onChange={(e) => {
                setPaymentModeFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent text-xs text-white focus:outline-none cursor-pointer pr-1"
            >
              <option value="ALL" className="bg-[#12131a] text-white">All Payment Modes</option>
              <option value="UPI" className="bg-[#12131a] text-white">UPI / QR Code</option>
              <option value="Net Banking" className="bg-[#12131a] text-white">Net Banking</option>
              <option value="Card" className="bg-[#12131a] text-white">Credit / Debit Card</option>
            </select>
          </div>

          {/* Date From */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-purple-400/40 focus-within:border-fuchsia-400/60 focus-within:shadow-[0_0_16px_rgba(217,70,239,0.18)] transition-all duration-200">
            <Calendar className="w-3 h-3 text-fuchsia-400 shrink-0" />
            <span className="text-slate-400 text-[11px] font-medium whitespace-nowrap">From:</span>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => {
                setDateFrom(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent text-xs text-white focus:outline-none [color-scheme:dark] cursor-pointer"
            />
          </div>

          {/* Date To */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-purple-400/40 focus-within:border-fuchsia-400/60 focus-within:shadow-[0_0_16px_rgba(217,70,239,0.18)] transition-all duration-200">
            <Calendar className="w-3 h-3 text-fuchsia-400 shrink-0" />
            <span className="text-slate-400 text-[11px] font-medium whitespace-nowrap">To:</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => {
                setDateTo(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent text-xs text-white focus:outline-none [color-scheme:dark] cursor-pointer"
            />
          </div>

          {/* Rows per page selector */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-purple-400/40 focus-within:border-fuchsia-400/60 transition-all duration-200">
            <span className="text-slate-400 text-[11px] font-medium">Rows:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-transparent text-xs text-white focus:outline-none cursor-pointer"
            >
              <option value={5} className="bg-[#12131a] text-white">5</option>
              <option value={10} className="bg-[#12131a] text-white">10</option>
              <option value={20} className="bg-[#12131a] text-white">20</option>
              <option value={50} className="bg-[#12131a] text-white">50</option>
            </select>
          </div>

          {/* Reset Filters button */}
          {(searchTerm || statusFilter !== "ALL" || paymentModeFilter !== "ALL" || dateFrom || dateTo) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-pink-500/10 hover:bg-pink-500/20 border border-pink-400/30 text-xs text-[#ff65b3] transition-all duration-200 hover:-translate-y-0.5 active:scale-95 font-medium ml-auto cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Transactions Table (10 Columns) */}
      <Card className="relative overflow-hidden rounded-2xl bg-gradient-to-b from-[#131524]/95 via-[#0f111d]/95 to-[#0b0d16]/95 backdrop-blur-md border border-white/10 hover:border-purple-400/25 shadow-[0_14px_40px_rgba(0,0,0,0.44),inset_0_1px_0_rgba(255,255,255,0.06)] transition-colors duration-300">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-fuchsia-500/70 to-transparent" />
        {loading ? (
          <div className="py-20 flex flex-col items-center justify-center text-center space-y-3">
            <Loader2 className="w-8 h-8 text-[#f0449b] animate-spin" />
            <p className="text-sm text-text-muted">Loading transactions from backend database...</p>
          </div>
        ) : error ? (
          <div className="py-16 px-4 text-center space-y-3">
            <AlertCircle className="w-10 h-10 text-red-400 mx-auto" />
            <p className="text-sm text-white font-medium">{error}</p>
            <Button onClick={fetchTransactions} variant="outline" className="text-xs border-white/10 text-white">
              Retry
            </Button>
          </div>
        ) : filteredTransactions.length === 0 ? (
          <div className="relative overflow-hidden py-20 px-4 text-center space-y-5">
            {/* Subtle dot grid & ambient aura */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-40 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_72%)] bg-[radial-gradient(rgba(168,85,247,0.22)_1px,transparent_1px)] [background-size:22px_22px]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-gradient-to-tr from-purple-600/15 via-fuchsia-500/15 to-pink-500/10 blur-3xl tx-orb-pulse"
            />

            {/* Floating animated icon centerpiece */}
            <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-3xl border border-purple-400/20 tx-ring-pulse"
              />
              <span
                aria-hidden="true"
                className="absolute inset-2 rounded-2xl border border-fuchsia-400/25 tx-ring-pulse-delayed"
              />
              <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500/25 via-fuchsia-500/20 to-pink-500/20 border border-purple-300/40 flex items-center justify-center shadow-[0_8px_32px_rgba(168,85,247,0.32),inset_0_1px_0_rgba(255,255,255,0.2)] tx-float-slow">
                <CreditCard className="w-7 h-7 text-fuchsia-200 drop-shadow-[0_0_10px_rgba(232,121,249,0.6)]" />
                <Sparkles className="w-3.5 h-3.5 text-amber-300 absolute -top-1.5 -right-1.5 animate-pulse" />
              </div>
            </div>

            <div className="relative space-y-1.5">
              <p className="text-base sm:text-lg text-white font-medium tracking-tight">
                No transactions found
              </p>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                {searchTerm || statusFilter !== "ALL" || paymentModeFilter !== "ALL" || dateFrom || dateTo
                  ? "No payment records match your search criteria or selected filters."
                  : "No payment transactions have been recorded yet. Select any plan to create an order."}
              </p>
            </div>

            <div className="relative pt-1">
              {searchTerm || statusFilter !== "ALL" || paymentModeFilter !== "ALL" || dateFrom || dateTo ? (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="group relative overflow-hidden inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-medium text-white bg-gradient-to-r from-purple-600/80 to-fuchsia-600/80 border border-purple-300/35 shadow-[0_6px_22px_rgba(168,85,247,0.35)] hover:shadow-[0_8px_28px_rgba(217,70,239,0.5)] hover:-translate-y-0.5 active:scale-95 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] cursor-pointer"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent"
                  />
                  <X className="relative z-10 w-3.5 h-3.5 transition-transform duration-300 group-hover:rotate-90" />
                  <span className="relative z-10">Clear Filters</span>
                </button>
              ) : (
                <Link
                  href="/subscription"
                  className="group relative overflow-hidden inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-medium text-white bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-500 border border-fuchsia-300/40 shadow-[0_8px_26px_rgba(192,38,211,0.38),inset_0_1px_0_rgba(255,255,255,0.24)] hover:shadow-[0_10px_34px_rgba(217,70,239,0.58)] hover:-translate-y-0.5 active:scale-95 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 tx-btn-shimmer bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/25 to-transparent"
                  />
                  <Sparkles className="relative z-10 w-3.5 h-3.5 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
                  <span className="relative z-10">Explore Plans</span>
                  <Crown className="relative z-10 w-3.5 h-3.5 text-amber-200 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-rotate-6" />
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left text-text-muted">
              <thead className="text-[11px] uppercase bg-white/[0.03] text-text-muted border-b border-white/10 tracking-wider">
                <tr>
                  <th className="px-4 py-3.5 font-normal text-center w-12">S.No.</th>
                  <th className="px-4 py-3.5 font-normal">Transaction ID</th>
                  <th className="px-4 py-3.5 font-normal">Plan Name</th>
                  <th className="px-4 py-3.5 font-normal">Amount</th>
                  <th className="px-4 py-3.5 font-normal">Payment Mode</th>
                  <th className="px-4 py-3.5 font-normal">Payment Gateway</th>
                  <th className="px-4 py-3.5 font-normal">Date</th>
                  <th className="px-4 py-3.5 font-normal">Time</th>
                  <th className="px-4 py-3.5 font-normal text-center">Status</th>
                  <th className="px-4 py-3.5 font-normal text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {paginatedTransactions.map((tx, idx) => {
                  const serialNo = (currentPage - 1) * pageSize + idx + 1;
                  const isSuccess = tx.status === "success";
                  const isPending = tx.status === "pending" || tx.status === "initiated";
                  const isCancelled = tx.status === "cancelled" || tx.status === "expired";
                  const isFailed = tx.status === "failed";
                  const isVerifying = verifyingOrderId === tx.order_id;
                  const isDownloadingThis = isDownloadingReceipt === (tx.order_id || tx.id);
                  const displayId = tx.order_id || tx.id || "N/A";
                  const paymentMode = getPaymentMode(tx);
                  const gateway = getPaymentGateway(tx);

                  const dateStr = tx.created_at ? format(new Date(tx.created_at), "dd MMM yyyy") : "N/A";
                  const timeStr = tx.created_at ? format(new Date(tx.created_at), "hh:mm:ss a") : "N/A";

                  return (
                    <tr
                      key={tx.order_id || tx.id || idx}
                      className="hover:bg-white/[0.02] transition-colors"
                    >
                      {/* 1. S.No. */}
                      <td className="px-4 py-3.5 text-center text-text-muted font-mono text-[11px]">
                        {serialNo}
                      </td>

                      {/* 2. Transaction ID */}
                      <td className="px-4 py-3.5 font-mono text-[11px] text-gray-200">
                        <div className="flex items-center gap-1.5">
                          <span className="font-normal text-purple-300">{displayId}</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(displayId)}
                            className="hover:text-white transition-colors cursor-pointer text-text-muted"
                            title="Copy Transaction ID"
                          >
                            {copiedId === displayId ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                          </button>
                        </div>
                        {tx.provider_reference && tx.provider_reference !== displayId && (
                          <div className="text-[10px] text-text-muted font-normal mt-0.5 truncate max-w-[140px]">
                            Ref: {tx.provider_reference}
                          </div>
                        )}
                      </td>

                      {/* 3. Plan Name */}
                      <td className="px-4 py-3.5 font-normal text-white">
                        <div>{tx.plan_name || tx.plan_id || "Subscription Plan"}</div>
                        {tx.purchased_credits ? (
                          <div className="text-[10px] text-[#f0449b] font-normal flex items-center gap-1 mt-0.5">
                            <Zap className="w-2.5 h-2.5 fill-[#f0449b]" />
                            <span>{tx.purchased_credits} credits</span>
                          </div>
                        ) : null}
                      </td>

                      {/* 4. Amount */}
                      <td className="px-4 py-3.5 font-normal text-white text-sm whitespace-nowrap">
                        ₹{(tx.amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                      </td>

                      {/* 5. Payment Mode */}
                      <td className="px-4 py-3.5 whitespace-nowrap text-neutral-300">
                        <span className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/5 text-[11px]">
                          {paymentMode}
                        </span>
                      </td>

                      {/* 6. Payment Gateway / Provider */}
                      <td className="px-4 py-3.5 text-text-muted whitespace-nowrap">
                        <span className="text-[11px] text-neutral-400">{gateway}</span>
                      </td>

                      {/* 7. Transaction Date */}
                      <td className="px-4 py-3.5 font-mono text-[11px] text-text-muted whitespace-nowrap">
                        {dateStr}
                      </td>

                      {/* 8. Transaction Time */}
                      <td className="px-4 py-3.5 font-mono text-[11px] text-text-muted whitespace-nowrap">
                        {timeStr}
                      </td>

                      {/* 9. Payment Status */}
                      <td className="px-4 py-3.5 whitespace-nowrap text-center">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-normal uppercase tracking-wider inline-flex items-center gap-1 ${
                            isSuccess
                              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                              : isPending
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              : isCancelled
                              ? "bg-slate-500/20 text-slate-300 border border-slate-500/30"
                              : "bg-red-500/20 text-red-300 border border-red-500/30"
                          }`}
                        >
                          {isSuccess ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : isPending ? (
                            <Clock className="w-3 h-3" />
                          ) : isCancelled ? (
                            <XCircle className="w-3 h-3" />
                          ) : (
                            <AlertCircle className="w-3 h-3" />
                          )}
                          <span>{tx.status}</span>
                        </span>
                      </td>

                      {/* 10. Action: View Details and Download Receipt */}
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Details Button */}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setSelectedTxForDetails(tx)}
                            title="View Transaction Details"
                            className="h-8 px-2 text-neutral-300 hover:text-white hover:bg-white/[0.08] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 mr-1 text-[#f0449b]" />
                            <span className="text-[11px]">Details</span>
                          </Button>

                          {/* Download Receipt Button */}
                          <Button
                            size="sm"
                            variant="ghost"
                            disabled={isDownloadingThis}
                            onClick={() => handleDownloadReceipt(tx)}
                            title="Download Official Receipt (PDF)"
                            className="h-8 px-2 text-neutral-300 hover:text-white hover:bg-white/[0.08] cursor-pointer"
                          >
                            {isDownloadingThis ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                            ) : (
                              <Download className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                            )}
                            <span className="text-[11px]">Receipt</span>
                          </Button>

                          {/* Verify button if pending */}
                          {isPending && (
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={isVerifying}
                              onClick={() => handleVerifyPending(tx.order_id)}
                              className="h-8 px-2 text-[11px] border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                            >
                              {isVerifying ? (
                                <Loader2 className="w-3 h-3 animate-spin mr-1" />
                              ) : (
                                <RefreshCw className="w-3 h-3 mr-1" />
                              )}
                              <span>Verify</span>
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Footer */}
        {!loading && filteredTransactions.length > 0 && (
          <div className="p-4 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-text-muted">
            <div>
              Showing{" "}
              <span className="text-white">
                {(currentPage - 1) * pageSize + 1}
              </span>{" "}
              to{" "}
              <span className="text-white">
                {Math.min(currentPage * pageSize, filteredTransactions.length)}
              </span>{" "}
              of <span className="text-white">{filteredTransactions.length}</span> transactions
              {filteredTransactions.length !== transactions.length && (
                <span className="text-neutral-500 ml-1">
                  (filtered from {transactions.length} total)
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={currentPage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="h-8 w-8 p-0 border-white/10 text-white bg-white/[0.03] hover:bg-white/[0.08]"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>

              <span className="px-3 py-1 font-normal text-white">
                Page {currentPage} of {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="h-8 w-8 p-0 border-white/10 text-white bg-white/[0.03] hover:bg-white/[0.08]"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* ─────────────────────────────────────────────────────────────────────────────
          TRANSACTION DETAILS MODAL
      ───────────────────────────────────────────────────────────────────────────── */}
      {selectedTxForDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg bg-[#0e0f17] border border-white/15 rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-white/10 bg-white/[0.02]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-r from-[#fc9a5d]/20 to-[#f0449b]/20 border border-[#f0449b]/30 flex items-center justify-center">
                  <CreditCard className="w-4 h-4 text-[#f0449b]" />
                </div>
                <div>
                  <h3 className="font-normal text-white text-base">Transaction Details</h3>
                  <p className="text-[11px] text-text-muted">
                    Order Ref: {selectedTxForDetails.order_id || selectedTxForDetails.id}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTxForDetails(null)}
                className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              {/* Amount & Status Banner */}
              <div className="flex items-center justify-between p-4 rounded-2xl bg-white/[0.03] border border-white/10">
                <div>
                  <span className="text-[11px] text-text-muted block">Transaction Amount</span>
                  <span className="text-2xl font-normal text-white mt-0.5 block">
                    ₹{(selectedTxForDetails.amount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-[10px] text-text-muted uppercase">
                    Currency: {selectedTxForDetails.currency || "INR"}
                  </span>
                </div>

                <div>
                  <span
                    className={`px-3 py-1.5 rounded-full text-xs font-normal uppercase tracking-wider inline-flex items-center gap-1.5 ${
                      selectedTxForDetails.status === "success"
                        ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                        : selectedTxForDetails.status === "pending" || selectedTxForDetails.status === "initiated"
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                        : selectedTxForDetails.status === "cancelled" || selectedTxForDetails.status === "expired"
                        ? "bg-slate-500/20 text-slate-300 border border-slate-500/30"
                        : "bg-red-500/20 text-red-300 border border-red-500/30"
                    }`}
                  >
                    {selectedTxForDetails.status === "success" ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : selectedTxForDetails.status === "pending" || selectedTxForDetails.status === "initiated" ? (
                      <Clock className="w-3.5 h-3.5" />
                    ) : selectedTxForDetails.status === "cancelled" || selectedTxForDetails.status === "expired" ? (
                      <XCircle className="w-3.5 h-3.5" />
                    ) : (
                      <AlertCircle className="w-3.5 h-3.5" />
                    )}
                    <span>{selectedTxForDetails.status}</span>
                  </span>
                </div>
              </div>

              {/* Failure Reason Alert (if failed/cancelled) */}
              {(selectedTxForDetails.status === "failed" || selectedTxForDetails.status === "cancelled") && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-300">
                  <div className="flex items-center gap-1.5 font-normal text-red-400">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>Transaction Not Completed</span>
                  </div>
                  <p className="mt-1 text-[11px] text-neutral-300">
                    Reason: {selectedTxForDetails.failure_reason || "User cancelled payment or session expired."}
                  </p>
                </div>
              )}

              {/* Customer Information */}
              <div className="space-y-2">
                <span className="text-[11px] font-normal text-neutral-400 uppercase tracking-wider block">
                  Customer Details
                </span>
                <div className="grid grid-cols-2 gap-2.5 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <div>
                    <span className="text-text-muted text-[10px] block">Customer Name</span>
                    <span className="text-white font-normal">{user?.name || user?.full_name || "Account User"}</span>
                  </div>
                  <div>
                    <span className="text-text-muted text-[10px] block">Email Address</span>
                    <span className="text-white font-normal truncate block">{user?.email || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-text-muted text-[10px] block">Phone Number</span>
                    <span className="text-white font-normal">{user?.phone || user?.phone_number || "N/A"}</span>
                  </div>
                  <div>
                    <span className="text-text-muted text-[10px] block">Account Status</span>
                    <span className="text-emerald-400 font-normal">Verified Active</span>
                  </div>
                </div>
              </div>

              {/* Plan & Subscription Details */}
              <div className="space-y-2">
                <span className="text-[11px] font-normal text-neutral-400 uppercase tracking-wider block">
                  Subscription Plan Details
                </span>
                <div className="grid grid-cols-2 gap-2.5 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <div>
                    <span className="text-text-muted text-[10px] block">Purchased Plan</span>
                    <span className="text-white font-normal">
                      {selectedTxForDetails.plan_name || selectedTxForDetails.plan_id || "Subscription Plan"}
                    </span>
                  </div>
                  <div>
                    <span className="text-text-muted text-[10px] block">Billing Cycle</span>
                    <span className="text-white font-normal">
                      {selectedTxForDetails.billing_cycle || "Monthly / Standard"}
                    </span>
                  </div>
                  <div>
                    <span className="text-text-muted text-[10px] block">AI Credits Included</span>
                    <span className="text-[#f0449b] font-normal flex items-center gap-1 mt-0.5">
                      <Zap className="w-3 h-3 fill-[#f0449b]" />
                      <span>{selectedTxForDetails.purchased_credits || 0} credits</span>
                    </span>
                  </div>
                  <div>
                    <span className="text-text-muted text-[10px] block">Gateway Settlement</span>
                    <span className="text-white font-normal">Auto-activated</span>
                  </div>
                </div>
              </div>

              {/* Payment Gateway & Transaction IDs */}
              <div className="space-y-2">
                <span className="text-[11px] font-normal text-neutral-400 uppercase tracking-wider block">
                  Payment Gateway Information
                </span>
                <div className="space-y-2 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <div className="flex items-center justify-between">
                    <span className="text-text-muted text-[11px]">Payment Mode:</span>
                    <span className="text-white font-medium">{getPaymentMode(selectedTxForDetails)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-text-muted text-[11px]">Gateway Provider:</span>
                    <span className="text-white font-medium">{getPaymentGateway(selectedTxForDetails)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-text-muted text-[11px]">Unique Order ID:</span>
                    <div className="flex items-center gap-1 font-mono text-purple-300">
                      <span>{selectedTxForDetails.order_id || selectedTxForDetails.id}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(selectedTxForDetails.order_id || selectedTxForDetails.id)}
                        className="hover:text-white"
                      >
                        {copiedId === (selectedTxForDetails.order_id || selectedTxForDetails.id) ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </div>
                  {selectedTxForDetails.provider_reference && (
                    <div className="flex items-center justify-between">
                      <span className="text-text-muted text-[11px]">Gateway Ref:</span>
                      <span className="font-mono text-neutral-300">{selectedTxForDetails.provider_reference}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-text-muted text-[11px]">Created At:</span>
                    <span className="font-mono text-neutral-300">
                      {selectedTxForDetails.created_at
                        ? format(new Date(selectedTxForDetails.created_at), "dd MMM yyyy, hh:mm:ss a")
                        : "N/A"}
                    </span>
                  </div>
                  {selectedTxForDetails.verified_at && (
                    <div className="flex items-center justify-between">
                      <span className="text-text-muted text-[11px]">Verified At:</span>
                      <span className="font-mono text-emerald-400">
                        {format(new Date(selectedTxForDetails.verified_at), "dd MMM yyyy, hh:mm:ss a")}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* PCI-DSS Security & Privacy note */}
              <div className="flex items-start gap-2 p-3 bg-white/[0.02] border border-white/5 rounded-xl text-[10px] text-neutral-400">
                <Lock className="w-3.5 h-3.5 text-neutral-400 shrink-0 mt-0.5" />
                <span>
                  PCI-DSS Encrypted. Sensitive payment information (card CVV, expiration, full numbers, UPI PIN) is
                  never stored or displayed on the platform.
                </span>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-white/10 bg-white/[0.02] flex items-center justify-between gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedTxForDetails(null)}
                className="border-white/10 text-white hover:bg-white/5 text-xs cursor-pointer"
              >
                Close
              </Button>

              <Button
                size="sm"
                onClick={() => handleDownloadReceipt(selectedTxForDetails)}
                className="bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#be32ff] hover:brightness-110 text-white text-xs font-normal shadow-md cursor-pointer flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Official Receipt</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Unified Export Format Selector Dialog (CSV or PDF) with Scale Pop & Soft Focus */}
      {isExportDialogOpen && (
        <div
          onClick={closeExportDialog}
          style={{
            animation: isClosingExportDialog
              ? "txExportBackdropOut 220ms ease-in forwards"
              : "txExportBackdropIn 260ms ease-out forwards",
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
        >
          <style>{`
            @keyframes txExportBackdropIn {
              from { opacity: 0; backdrop-filter: blur(0px); }
              to { opacity: 1; backdrop-filter: blur(8px); }
            }
            @keyframes txExportBackdropOut {
              from { opacity: 1; backdrop-filter: blur(8px); }
              to { opacity: 0; backdrop-filter: blur(0px); }
            }
            @keyframes txExportScalePopIn {
              0% {
                opacity: 0;
                transform: scale(0.72) translateY(8px);
                filter: blur(6px);
              }
              70% {
                opacity: 1;
                transform: scale(1.035) translateY(-1px);
                filter: blur(0px);
              }
              100% {
                opacity: 1;
                transform: scale(1) translateY(0px);
                filter: blur(0px);
              }
            }
            @keyframes txExportScalePopOut {
              0% {
                opacity: 1;
                transform: scale(1);
                filter: blur(0px);
              }
              100% {
                opacity: 0;
                transform: scale(0.72) translateY(6px);
                filter: blur(4px);
              }
            }
          `}</style>

          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            style={{
              animation: isClosingExportDialog
                ? "txExportScalePopOut 220ms cubic-bezier(0.4, 0, 1, 1) forwards"
                : "txExportScalePopIn 340ms cubic-bezier(0.22, 1, 0.36, 1) forwards",
            }}
            className="relative w-full max-w-sm rounded-3xl bg-[#111322]/95 border border-white/15 p-6 text-center shadow-[0_24px_70px_rgba(0,0,0,0.85),0_0_45px_rgba(168,85,247,0.18)]"
          >
            <button
              type="button"
              onClick={closeExportDialog}
              aria-label="Close export options"
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="w-11 h-11 mx-auto rounded-full bg-purple-500/15 border border-purple-400/35 flex items-center justify-center shadow-[0_0_20px_rgba(168,85,247,0.22)]">
              {exportSuccessFormat ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              ) : (
                <Download className="w-5 h-5 text-purple-400" />
              )}
            </div>

            <h3 className="mt-4 text-lg font-medium text-white tracking-tight">
              {exportSuccessFormat
                ? `${exportSuccessFormat.toUpperCase()} Downloaded`
                : "Export Report"}
            </h3>
            <p className="mt-1.5 text-xs font-normal text-slate-400 leading-relaxed">
              {filteredTransactions.length > 0
                ? `Choose your format to download ${filteredTransactions.length} transaction records.`
                : "Choose CSV or PDF format to download your report."}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSelectExportFormat("csv")}
                disabled={isExportingPdf}
                className="group h-11 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/35 hover:border-emerald-400/60 text-xs font-medium text-emerald-300 hover:text-emerald-200 hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-400 transition-transform duration-200 group-hover:scale-110" />
                <span>{exportSuccessFormat === "csv" ? "CSV Saved" : "CSV"}</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectExportFormat("pdf")}
                disabled={isExportingPdf}
                className="group h-11 rounded-2xl bg-gradient-to-r from-[#7d36fa]/25 via-[#be32ff]/25 to-[#f0449b]/25 hover:from-[#7d36fa]/40 hover:via-[#be32ff]/40 hover:to-[#f0449b]/40 border border-purple-400/40 hover:border-pink-400/60 text-xs font-medium text-purple-200 hover:text-white hover:-translate-y-0.5 active:scale-95 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isExportingPdf ? (
                  <Loader2 className="w-4 h-4 animate-spin text-purple-300" />
                ) : (
                  <FileText className="w-4 h-4 text-purple-300 transition-transform duration-200 group-hover:scale-110" />
                )}
                <span>{exportSuccessFormat === "pdf" ? "PDF Saved" : "PDF"}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={closeExportDialog}
              className="mt-3 w-full h-9 rounded-full bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-normal text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes txFloatSlow {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-6px);
          }
        }
        @keyframes txRingPulse {
          0% {
            transform: scale(0.92);
            opacity: 0.7;
          }
          70%,
          100% {
            transform: scale(1.16);
            opacity: 0;
          }
        }
        @keyframes txOrbPulse {
          0%,
          100% {
            transform: translate(-50%, -50%) scale(0.95);
            opacity: 0.55;
          }
          50% {
            transform: translate(-50%, -50%) scale(1.08);
            opacity: 0.9;
          }
        }
        @keyframes txBtnShimmer {
          0% {
            transform: translateX(-120%);
          }
          45%,
          100% {
            transform: translateX(120%);
          }
        }
        .tx-float-slow {
          animation: txFloatSlow 3.4s ease-in-out infinite;
        }
        .tx-ring-pulse {
          animation: txRingPulse 2.8s cubic-bezier(0.22, 1, 0.36, 1) infinite;
        }
        .tx-ring-pulse-delayed {
          animation: txRingPulse 2.8s cubic-bezier(0.22, 1, 0.36, 1) 0.9s infinite;
        }
        .tx-orb-pulse {
          animation: txOrbPulse 4.5s ease-in-out infinite;
        }
        .tx-btn-shimmer {
          animation: txBtnShimmer 3.8s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
