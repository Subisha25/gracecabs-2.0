import React, { useEffect, useRef, useState } from "react";
import PageLayout from "../../../components/PageLayout";
import CommonButton from "../../../components/CommonButton";
import InputBox from "../../../components/InputBox";
import axiosInstance from "../../../utils/axiosInstance";
import * as XLSX from "xlsx-js-style";

type Company = {
  companyId: string;
  companyName: string;
};

const OverallInvoiceReport: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState<{ from: string; to: string }>({
    from: "",
    to: "",
  });
  const [selectedCompany, setSelectedCompany] = useState<string>("");
  const [downloading, setDownloading] = useState(false);
  const [downloadComplete, setDownloadComplete] = useState(false);
  const filterFormRef = useRef<HTMLFormElement | null>(null);

  /* -------------------- FETCH COMPANIES -------------------- */
  const fetchCompanies = async () => {
    try {
      setLoading(true);
      const { data } = await axiosInstance.get<{ data: Company[] }>(
        `/company/getAllCompany?status=0`
      );
      setCompanies(data.data || []);
    } catch (err) {
      console.error("Error fetching companies", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  /* -------------------- DOWNLOAD EXCEL -------------------- */
  const downloadExcel = async () => {
    if (!dateRange.from || !dateRange.to || !selectedCompany) {
      alert("Please select date range and company");
      return;
    }

    try {
      setDownloading(true);
      setDownloadComplete(false);

      const { data } = await axiosInstance.get(`/order/getallinvoicereport`, {
        params: {
          from: dateRange.from,
          to: dateRange.to,
          companyId: selectedCompany,
        },
      });

      const rows: any[] = data.rows || [];

      const selectedCompanyName =
        companies.find((c) => c.companyId === selectedCompany)?.companyName ||
        "InvoiceReport";

      /* -------------------- HEADERS (EXACT ORDER) -------------------- */
      const headers = [
        "S.no",
        "Order Number",
        "Trip Sheet Number",
        "Invoice Number",
        "Invoice Date",
        "Pickup Date",
        "Company",
        "Vehicle No",
        "Car Type",
        "User Name",
        "Guest Name",
        "PickUp Point",
        "Trip Details",
        "Starting (Km)",
        "Closing (Km)",
        "Total (Km)",
        "Starting Time",
        "Closing Time",
        "Total Hrs",
        "Extra KM",
        "Extra Hrs",
        "Package",
        "Cab charge",
        "Driver Bata",
        "Gross Amount",
        "CGST @ (2.5%)",
        "SGST @ (2.5%)",
        "Toll & Parking & Permit",
        "Invoice Amount",
        "Payment Status"
      ];

      /* -------------------- ROWS -------------------- */
      const excelData = rows.map((row: any) => [
        row.sno,
        row.orderNumber,
        row.tripSheetNumber,
        row.invoiceNumber,
        row.invoiceDate ? row.invoiceDate.slice(0, 10) : "",
        row.pickupDate ? row.pickupDate.slice(0, 10) : "",
        row.companyName,
        row.vehicleNumber,
        row.carType,
        row.userName,
        row.behalfOfName,
        row.pickupPoint,
        row.tripDetails,
        row.garageOpenKm,
        row.garageCloseKm,
        row.totalKm,
        row.garageOpenDateTime,
        row.garageCloseDateTime,
        row.usageHours,
        row.additionalKms,
        row.additionalHours,
        row.packageLabel,
        row.cabCharge,
        row.driverBata,
        row.grossAmount,
        row.cgstAmount,
        row.sgstAmount,
        row.tollParking,
        row.invoiceAmount,
        row.paymentStatus,
      ]);

      /* -------------------- EXCEL SHEET -------------------- */
      const ws = XLSX.utils.aoa_to_sheet([headers, ...excelData]);

      /* ✅ DARK BORDER STYLE */
      const darkBorder = {
        top: { style: "thin", color: { rgb: "000000" } },
        bottom: { style: "thin", color: { rgb: "000000" } },
        left: { style: "thin", color: { rgb: "000000" } },
        right: { style: "thin", color: { rgb: "000000" } },
      };

      /* ✅ STYLE ALL CELLS WITH DARK BORDERS */
      const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');

      for (let R = range.s.r; R <= range.e.r; ++R) {
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const cellRef = XLSX.utils.encode_cell({ r: R, c: C });
          if (!ws[cellRef]) ws[cellRef] = { t: "s", v: "" };

          // ✅ HEADER ROW (Row 0) - Bold + Gray Background
          if (R === 0) {
            ws[cellRef].s = {
              font: { bold: true, sz: 11, color: { rgb: "000000" } },
              alignment: { vertical: "center", horizontal: "center", wrapText: true },
              fill: { patternType: "solid", fgColor: { rgb: "D3D3D3" } },
              border: darkBorder,
            };
          } 
          // ✅ DATA ROWS - Dark borders only
          else {
            ws[cellRef].s = {
              border: darkBorder,
              alignment: { vertical: "center", horizontal: "center" },
            };

            // ✅ PAYMENT STATUS COLUMN (Last column - index 29)
            if (C === 29) { // Payment Status column (30th column, index 29)
              const value = ws[cellRef].v?.toString().toLowerCase();
              
              if (value === "pending") {
                ws[cellRef].s.fill = { patternType: "solid", fgColor: { rgb: "f44336" } }; // Red
                ws[cellRef].s.font = { color: { rgb: "FFFFFF" }, bold: true }; // White text
              } else if (value === "paid") {
                ws[cellRef].s.fill = { patternType: "solid", fgColor: { rgb: "71c24e" } }; // Green
                ws[cellRef].s.font = { color: { rgb: "000000" }, bold: true }; // Black text
              }
            }
          }
        }
      }

      /* ✅ COLUMN WIDTHS */
      ws["!cols"] = [
        { wch: 6 },  // S.no
        { wch: 16 }, // Order Number
        { wch: 18 }, // Trip Sheet
        { wch: 18 }, // Invoice No
        { wch: 14 }, // Invoice Date
        { wch: 14 }, // Pickup Date
        { wch: 22 }, // Company
        { wch: 14 }, // Vehicle No
        { wch: 14 }, // Car Type
        { wch: 25 }, // User Name
        { wch: 20 }, // Guest Name
        { wch: 18 }, // Pickup Point
        { wch: 30 }, // Trip Details
        { wch: 14 }, // Start KM
        { wch: 14 }, // End KM
        { wch: 14 }, // Total KM
        { wch: 18 }, // Start Time
        { wch: 18 }, // End Time
        { wch: 12 }, // Total Hrs
        { wch: 12 }, // Extra KM
        { wch: 12 }, // Extra Hrs
        { wch: 14 }, // Package
        { wch: 14 }, // Cab charge
        { wch: 14 }, // Driver Bata
        { wch: 16 }, // Gross
        { wch: 14 }, // CGST
        { wch: 14 }, // SGST
        { wch: 22 }, // Toll / Parking
        { wch: 16 }, // Invoice Amount
        { wch: 16 }, // Payment Status
      ];

      /* ✅ ROW HEIGHT FOR HEADER */
      ws["!rows"] = [{ hpt: 30 }];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "InvoiceReport");

      XLSX.writeFile(
        wb,
        `${selectedCompanyName.replace(/[^a-zA-Z0-9]/g, "_")}_InvoiceReport.xlsx`
      );

      setTimeout(() => {
        setDownloadComplete(true);
        setDownloading(false);
      }, 1000);
    } catch (err) {
      console.error("Download error", err);
      alert("Failed to download report");
      setDownloading(false);
    }
  };

  const isFormFilled = dateRange.from && dateRange.to && selectedCompany;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter") return;

      const active = document.activeElement as HTMLElement | null;

      // ✅ only when focus is inside this form
      if (filterFormRef.current && active && filterFormRef.current.contains(active)) {
        e.preventDefault();

        // ✅ prevent submit if not filled / already downloading
        if (!isFormFilled || downloading) return;

        downloadExcel();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isFormFilled, downloading, selectedCompany, dateRange.from, dateRange.to]);

  return (
    <PageLayout>
      <div className="py-6">
        <h1 className="text-3xl font-bold mb-4">Overall Invoice Report</h1>

        <form ref={filterFormRef} className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <InputBox
            label="From Date"
            name="from"
            type="date"
            required
            onChange={(_, value) =>
              setDateRange((p) => ({ ...p, from: value }))
            }
          />
          <InputBox
            label="To Date"
            name="to"
            type="date"
            required
            onChange={(_, value) =>
              setDateRange((p) => ({ ...p, to: value }))
            }
          />
          <InputBox
            label="Company"
            name="company"
            type="select"
            required
         options={[
    { label: "All", value: "ALL" },
    ...companies.map((c) => ({
      label: c.companyName,
      value: c.companyId,
    })),
  ]}
            onChange={(_, value) => setSelectedCompany(value)}
          />
        </form>

        <div className="flex items-center space-x-4">
          {!downloading && !downloadComplete && (
            <CommonButton
              variant="success"
              onClick={downloadExcel}
              disabled={!isFormFilled}
            >
              Download
            </CommonButton>
          )}

          {downloading && (
            <p className="text-blue-600">
              Download is processing… Please wait
            </p>
          )}

          {downloadComplete && (
            <p
              className="text-green-600 underline cursor-pointer"
              onClick={() => setDownloadComplete(false)}
            >
              Download completed! Click to download another report.
            </p>
          )}
        </div>
      </div>
    </PageLayout>
  );
};

export default OverallInvoiceReport;