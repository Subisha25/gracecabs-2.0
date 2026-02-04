// src/SuperAdmin/pages/Orders/PaymentPendingList.tsx
import React, { useState, useEffect } from "react";
import PageLayout from "../../../components/PageLayout";
import { DataTable, Column } from "../../../components/DataTable";
import SearchBar from "../../../components/SearchBar";
import axiosInstance from "../../../utils/axiosInstance";
import { useNavigate, useLocation } from "react-router-dom";
import { showToast, AlertContainer } from "../../../components/AlertBox";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileInvoiceDollar } from "@fortawesome/free-solid-svg-icons";

interface ApiItem {
  bookingId: string;
  bookingCode: string;
  bookingDate: string;
  pickupPoint: string;
  userId: string;
  createdAt: string;

  invoiceNumber?: string;
  invoiceId?: string;
  invoiceAmount?: number;

  userName?: string;
  companyName?: string;

  orderDate?: string;
  pickupDate?: string;
}

interface MonthlyApiItem {
  monthlyInvoiceId: string;
  invoiceId?: string;
  invoiceNumber?: string;
  orderDate?: string;
  companyName?: string;
  pickupPoint?: string;
}

/* ---------- helpers ---------- */
const formatToCustom = (dateString: string) => {
  if (!dateString) return "-";
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return dateString;

  let day = String(d.getDate()).padStart(2, "0");
  let month = String(d.getMonth() + 1).padStart(2, "0");
  let year = d.getFullYear();

  let hours = d.getHours();
  let minutes = String(d.getMinutes()).padStart(2, "0");
  let ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12;

  return `${day}/${month}/${year} ${hours}:${minutes} ${ampm}`;
};

const getFilenameFromDisposition = (cd?: string | null) => {
  if (!cd) return null;
  const m = cd.match(/filename\*?=(?:UTF-8''|")?([^\";]+)/i);
  return m ? decodeURIComponent(m[1].replace(/\"/g, "")) : null;
};

const PaymentPendingList: React.FC = () => {
  const location = useLocation();
  const { userId } = location.state || {};

  const [searchValue, setSearchValue] = useState("");
  const [orders, setOrders] = useState<ApiItem[]>([]);
  const [monthlyOrders, setMonthlyOrders] = useState<MonthlyApiItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<{
    bookingId: string;
    bookingCode: string;
  } | null>(null);

  const [viewType, setViewType] = useState<"regular" | "monthly">("regular");

  // ✅ for per-row download state (optional; DataTable might show loading if you pass it)
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const navigate = useNavigate();

  // ---------------- REGULAR FETCH ----------------
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get("/emp/paymentPendingOrderCount");
      const data = res.data?.data || [];

      let formatted: ApiItem[] = data.map((item: any) => {
        const booking = item.booking || {};
        const closePending = item.closePending || {};
        return {
          bookingId: booking.bookingId,
          bookingCode: booking.bookingCode,
          invoiceId: item.invoiceId,
          invoiceNumber: item.invoiceNumber ? String(item.invoiceNumber) : "-",
          invoiceAmount: item.invoiceAmount ?? 0,
          pickupPoint: booking.pickupPoint || "-",
          pickupDate: formatToCustom(closePending.pickupDate || booking.bookingDate),
          orderDate: formatToCustom(item.createdAt),
          userName: booking.user?.username || "-",
          companyName: booking.user?.company?.companyName || "-",
          userId: booking.userId,
          createdAt: item.createdAt,
          bookingDate: booking.bookingDate,
        };
      });

      if (userId) {
        formatted = formatted.filter((o) => o.userId === userId);
      }

      // local search for regular
      if (searchValue.trim()) {
        const s = searchValue.toLowerCase();
        formatted = formatted.filter(
          (o) =>
            (o.bookingCode || "").toLowerCase().includes(s) ||
            (o.invoiceNumber || "").toLowerCase().includes(s) ||
            (o.userName || "").toLowerCase().includes(s) ||
            (o.companyName || "").toLowerCase().includes(s)
        );
      }

      setOrders(formatted);
    } catch (err) {
      console.error("Error fetching payment pending orders:", err);
      showToast("Failed to load payment pending orders", "error");
    } finally {
      setLoading(false);
    }
  };

  // ---------------- MONTHLY FETCH ----------------
  const fetchMonthlyOrders = async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get("/closePendingOrder/monthlyInvoice/getAll");
      let data = res.data?.data || [];

      let formatted: MonthlyApiItem[] = data.map((item: any) => ({
        monthlyInvoiceId: item.monthlyInvoiceId,
        invoiceId: item.invoice?.invoiceId ?? "",
        invoiceNumber: item.invoice?.invoiceNumber ? String(item.invoice.invoiceNumber) : "-",
        orderDate: formatToCustom(item.invoice?.createdAt || item.createdAt),
        companyName: item.companyName || "-",
        pickupPoint: "Monthly Booking",
      }));

      // local search for monthly
      if (searchValue.trim()) {
        const s = searchValue.toLowerCase();
        formatted = formatted.filter(
          (m) =>
            (m.invoiceNumber || "").toLowerCase().includes(s) ||
            (m.companyName || "").toLowerCase().includes(s)
        );
      }

      setMonthlyOrders(formatted);
    } catch (err) {
      console.error(err);
      showToast("Failed to load monthly invoices", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (viewType === "regular") fetchOrders();
    else fetchMonthlyOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewType]);

  // when searching, just re-run current view type fetch
  const handleSearch = async (query: string) => {
    setSearchValue(query);
    if (viewType === "regular") fetchOrders();
    else fetchMonthlyOrders();
  };

  // ---------------- NAV HANDLERS ----------------
  const handleView = (order: ApiItem) => {
    navigate(`/orders/view/payment-pending-order/${order.bookingId}`, {
      state: {
        userId: order.userId,
        invoiceNumber: order.invoiceNumber,
        invoiceId: order.invoiceId,
        invoiceAmount: order.invoiceAmount,
      },
    });
  };

  const handleMonthlyView = (row: MonthlyApiItem) => {
    navigate(`/orders/view/payment-pending-order/${row.monthlyInvoiceId}?type=monthly`, {
      state: {
        monthlyInvoiceId: row.monthlyInvoiceId,
        invoiceId: row.invoiceId,
        invoiceNumber: row.invoiceNumber,
        companyName: row.companyName,
      },
    });
  };

  const handleMonthlyEdit = (row: MonthlyApiItem) => {
    navigate("/booking/monthlybooking", {
      state: {
        mode: "edit",
        monthlyInvoiceId: row.monthlyInvoiceId,
      },
    });
  };

  // ---------------- DOWNLOAD (REGULAR) ----------------
  // ✅ same like MyPendingInvoices -> row click download pdf
//   const handleInvoiceDownload = async (row: ApiItem) => {
//     if (!row.invoiceId) {
//       showToast("Invoice not generated", "error");
//       return;
//     }

//     try {
// setDownloadingId(row.bookingId);
//       // ✅ use same endpoint pattern you used in MyPendingInvoices
//       // If your backend expects userId too, you can change URL accordingly.
//       const url = `/order/user/invoices/${row.bookingId}/${row.invoiceId}/pdf`;

//       const res = await axiosInstance.get(url, { responseType: "blob" });

//       const cd =
//         (res.headers &&
//           (res.headers["content-disposition"] ||
//             res.headers["Content-Disposition"])) ||
//         null;

//       const filename =
//         getFilenameFromDisposition(cd) ||
//         `Invoice-${row.invoiceNumber || row.bookingCode}.pdf`;

//       const blob = new Blob([res.data], { type: "application/pdf" });
//       const href = URL.createObjectURL(blob);

//       const a = document.createElement("a");
//       a.href = href;
//       a.download = filename;
//       document.body.appendChild(a);
//       a.click();
//       a.remove();
//       URL.revokeObjectURL(href);
//     } catch (e: any) {
//       console.error(e);
//       showToast(e?.response?.data?.message || "Failed to download invoice", "error");
//     } finally {
//       setDownloadingId(null);
//     }
//   };

const handleInvoiceDownload = async (row: ApiItem) => {
  if (!row.bookingId) {
    showToast("Invoice not generated", "error");
    return;
  }

  try {
    setDownloadingId(row.bookingId);

    const res = await axiosInstance.post(
      "/downloadPdf/generate-invoice-pdf",
      { bookingId: row.bookingId }
    );

    if (!res.data?.success) {
      showToast("Failed to generate invoice", "error");
      return;
    }

    // ✅ USE BACKEND-PROVIDED URL
    const { downloadUrl } = res.data.data;
    window.location.href = downloadUrl;

  } catch (err: any) {
    console.error(err);
    showToast(
      err?.response?.data?.message || "Failed to download invoice",
      "error"
    );
  } finally {
    setDownloadingId(null);
  }
};


// ---------------- DOWNLOAD (MONTHLY) ----------------
// ---------------- DOWNLOAD (MONTHLY) ----------------
const handleMonthlyInvoiceDownload = async (row: MonthlyApiItem) => {
  if (!row.monthlyInvoiceId) {
    showToast("Monthly invoice id missing", "error");
    return;
  }

  try {
    const res = await axiosInstance.post(
      "/downloadPdf/month-generate-invoice-pdf",
      {
        monthlyInvoiceId: row.monthlyInvoiceId,
      }
    );

    if (!res.data?.success) {
      showToast("Failed to generate monthly invoice", "error");
      return;
    }

    const downloadUrl = res.data.data.downloadUrl;

    // ✅ triggers browser download
    window.location.href = downloadUrl;

  } catch (err: any) {
    console.error(err);
    showToast(
      err?.response?.data?.message || "Failed to download monthly invoice",
      "error"
    );
  }
};


  // cancel (regular)
  const handleCancel = (order: ApiItem) => {
    setSelectedOrder({ bookingId: order.bookingId, bookingCode: order.bookingCode });
    setShowCancelModal(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedOrder) return;
    try {
      await axiosInstance.put("/order/cancelBooking", {
        bookingId: selectedOrder.bookingId,
        remarks: "Cancelled by employee",
      });
      setOrders((prev) => prev.filter((o) => o.bookingId !== selectedOrder.bookingId));
      showToast(`Order #${selectedOrder.bookingCode} cancelled successfully`, "success");
    } catch (error) {
      showToast("Failed to cancel order. Please try again.", "error");
    } finally {
      setShowCancelModal(false);
      setSelectedOrder(null);
    }
  };

  // ---------------- COLUMNS ----------------
  const regularColumns: Column<ApiItem>[] = [
    { header: "Order Number", accessor: "bookingCode" },
    { header: "Invoice Number", accessor: "invoiceNumber" },
    { header: "Order Date", accessor: "orderDate" },
    { header: "Pickup Date", accessor: "pickupDate" },
    { header: "Travel Package", accessor: "pickupPoint" },
    { header: "User Name", accessor: "userName" },
    { header: "Company Name", accessor: "companyName" },
  ];

  const monthlyColumns: Column<MonthlyApiItem>[] = [
    { header: "Invoice Number", accessor: "invoiceNumber" },
    { header: "Invoice Date", accessor: "orderDate" },
    { header: "Travel Package", accessor: "pickupPoint" },
    { header: "Company Name", accessor: "companyName" },
   {
    header: "Actions",
    accessor: "monthlyInvoiceId",
    render: (row) => (
      <div className="flex items-center gap-2">
        {/* ✏️ Edit */}
        <button
          type="button"
          title="Edit"
          onClick={() => handleMonthlyEdit(row)}
          className="h-9 w-9 rounded-lg border flex items-center justify-center hover:bg-slate-50"
        >
          ✏️
        </button>

        {/* 📄 Download */}
        <button
          type="button"
          title="Download Invoice"
          onClick={() => handleMonthlyInvoiceDownload(row)}
          className="h-9 px-3 rounded-lg border flex items-center gap-1 hover:bg-slate-50"
        >
          <FontAwesomeIcon icon={faFileInvoiceDollar} />
          <span className="text-sm">
            {downloadingId === row.monthlyInvoiceId ? "Downloading..." : "Download"}
          </span>
        </button>
      </div>
    ),
  },
];
  return (
    <PageLayout>
      <AlertContainer />

      <div className="px-4 py-6">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          List Payment Pending Orders
        </h1>

        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex-1">
            <SearchBar
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              onSearch={() => handleSearch(searchValue)}
              placeholder="Search by User, Company, Order No, Invoice No"
            />
          </div>

          <div className="flex gap-2 whitespace-nowrap">
            <button
              onClick={() => setViewType("regular")}
              className={`px-4 py-2 rounded font-semibold ${
                viewType === "regular"
                  ? "bg-[#275981] text-white"
                  : "bg-gray-200 text-gray-700"
              }`}
            >
              Regular
            </button>
            <button
              onClick={() => setViewType("monthly")}
              className={`px-4 py-2 rounded font-semibold ${
                viewType === "monthly"
                  ? "bg-[#275981] text-white"
                  : "bg-gray-200 text-gray-700"
              }`}
            >
              Monthly
            </button>
          </div>
        </div>

        {viewType === "regular" ? (
          <DataTable<ApiItem>
            columns={regularColumns}
            data={orders}
            onView={handleView}
            onCancel={handleCancel}
            // ✅ ADD THIS (download like MyPendingInvoices)
            onInvoice={handleInvoiceDownload}
invoiceLabel={(row: ApiItem) =>
  downloadingId === row.invoiceId ? "Downloading..." : "Download"
}            invoiceIcon={<FontAwesomeIcon icon={faFileInvoiceDollar} className="mr-1" />}
            loading={loading}
            rowsPerPage={10}
          />
        ) : (
          <DataTable<MonthlyApiItem>
            columns={monthlyColumns}
            data={monthlyOrders}
            onView={handleMonthlyView}
            loading={loading}
            rowsPerPage={10}
          />
        )}
      </div>

      {showCancelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md text-center">
            <h2 className="text-xl font-semibold mb-4">Cancel Confirmation</h2>
            <p className="mb-6">
              Do you want to cancel this order{" "}
              <span className="font-bold">#{selectedOrder?.bookingCode}</span>?
            </p>
            <div className="flex justify-center gap-4">
              <button
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded"
                onClick={handleConfirmCancel}
              >
                Yes, Cancel
              </button>
              <button
                className="bg-gray-400 hover:bg-gray-500 text-white px-6 py-2 rounded"
                onClick={() => setShowCancelModal(false)}
              >
                No
              </button>
            </div>
          </div>
        </div>
      )}
    </PageLayout>
  );
};

export default PaymentPendingList;