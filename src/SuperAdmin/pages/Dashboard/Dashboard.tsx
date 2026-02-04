import React, { useEffect, useMemo, useState } from "react";
import PageLayout from "../../../components/PageLayout";
import { showToast } from "../../../components/AlertBox";
import axiosInstance from "../../../utils/axiosInstance";

import {
  Calendar,
  Filter,
  Download,
  Bell,
  ChevronDown,
  Clock,
  CheckCircle,
  AlertCircle,
  CreditCard,
  LucideIcon,
  Search,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

import { CircularProgressbarWithChildren, buildStyles } from "react-circular-progressbar";
import "react-circular-progressbar/dist/styles.css";

interface MonthlyBooking {
  year: number;
  month: number;
  totalBookings: number;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

type StatCard = {
  title: string;
  value: number | string;
  icon: LucideIcon;
};

type LinePoint = {
  name: string;
  outstation: number;
  instant: number;
  regular: number;
};

const Dashboard: React.FC = () => {
  const [confirmPendingCount, setConfirmPendingCount] = useState<number>(0);
  const [paymentPendingCount, setPaymentPendingCount] = useState<number>(0);
  const [closedOrdersCount, setClosedOrdersCount] = useState<number>(0);
  const [completedOrdersCount, setCompletedOrdersCount] = useState<number>(0);

  const [bookingData, setBookingData] = useState<any[]>([]);
  const [yearRange, setYearRange] = useState<string>("");

  const [pendingPercentage, setPendingPercentage] = useState<number>(0);
  const [completedPercentage, setCompletedPercentage] = useState<number>(0);

  // ---- Dummy trend chart (screenshot la irukura maari) ----
  // If you have real hourly stats API, replace this.
  const trendData: LinePoint[] = useMemo(
    () => [
      { name: "6 AM", outstation: 1, instant: 6, regular: 2 },
      { name: "7 AM", outstation: 2, instant: 8, regular: 3 },
      { name: "8 AM", outstation: 4, instant: 8, regular: 6 },
      { name: "9 AM", outstation: 3, instant: 12, regular: 5 },
      { name: "10 AM", outstation: 5, instant: 7, regular: 6 },
      { name: "11 AM", outstation: 6, instant: 9, regular: 5 },
      { name: "12 PM", outstation: 4, instant: 12, regular: 6 },
      { name: "1 PM", outstation: 3, instant: 10, regular: 6 },
      { name: "2 PM", outstation: 2, instant: 9, regular: 5 },
      { name: "3 PM", outstation: 2, instant: 8, regular: 5 },
    ],
    []
  );

  // ---- Cards (screenshot la top left 4 small cards madhiri) ----
  const statCards: StatCard[] = useMemo(
    () => [
      { title: "Bookings", value: confirmPendingCount, icon: Clock },
      { title: "Total Rides", value: paymentPendingCount, icon: CreditCard },
      { title: "Suppliers", value: closedOrdersCount, icon: AlertCircle },
      { title: "Billings", value: completedOrdersCount, icon: CheckCircle },
    ],
    [confirmPendingCount, paymentPendingCount, closedOrdersCount, completedOrdersCount]
  );

  // ---- Fetch counts ----
  useEffect(() => {
    const fetchCounts = async () => {
      try {
        const confirmRes = await axiosInstance.get("/emp/confirmPendingOrderCountWeb");
        setConfirmPendingCount(confirmRes.data.count || 0);

        const paymentRes = await axiosInstance.get("/emp/paymentPendingOrderCount");
        setPaymentPendingCount(paymentRes.data.count || 0);

        const closedRes = await axiosInstance.get("/order/status/confirmed");
        setClosedOrdersCount(closedRes.data?.data?.length || 0);

        const completedRes = await axiosInstance.get("/emp/getcompletedlist");
        setCompletedOrdersCount(completedRes.data?.data?.length || 0);
      } catch (err) {
        showToast("Error fetching order counts", "error");
      }
    };

    fetchCounts();
  }, []);

  // ---- Fetch donut + monthly bookings ----
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const statusRes = await axiosInstance.get("/invoiceRoutes/invoice/status-count");
        if (statusRes.data.success) {
          setPendingPercentage(parseFloat(statusRes.data.data.pendingPercentage || "0"));
          setCompletedPercentage(parseFloat(statusRes.data.data.completedPercentage || "0"));
        }

        const bookingsRes = await axiosInstance.get("/order/getmonthlybookings");
        if (bookingsRes.data.success) {
          const formatted = bookingsRes.data.data.map((item: MonthlyBooking) => ({
            date: `${MONTHS[item.month - 1]}`,
            totalBookings: item.totalBookings,
            year: item.year,
          }));

          const years = bookingsRes.data.data.map((item: MonthlyBooking) => item.year);
          const minYear = Math.min(...years);
          const maxYear = Math.max(...years);

          setYearRange(minYear === maxYear ? `${minYear}` : `${minYear} - ${maxYear}`);
          setBookingData(formatted);
        }
      } catch (err) {
        showToast("Error fetching dashboard data", "error");
      }
    };

    fetchDashboard();
  }, []);

  // ---- Active vehicles donut (dummy values; API irundha replace pannunga) ----
  const ownVehicles = 38;
  const supplierVehicles = 82;
  const activeVehiclesTotal = ownVehicles + supplierVehicles;

  // ---- Booking type donut (dummy %; API irundha replace pannunga) ----
  const bookingMix = {
    outstation: 3.05,
    instant: 10.12,
    regular: 6.03,
  };
  const bookingMixTotal = bookingMix.outstation + bookingMix.instant + bookingMix.regular;
  const bookingMixPercent = bookingMixTotal > 0 ? (bookingMix.instant / bookingMixTotal) * 100 : 0;

  return (
    <PageLayout>
      <div className="min-h-screen bg-[#f6f7fb]">
        {/* Top Bar */}
        <div className="px-6 pt-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}
            <div className="flex items-center gap-3">
              <div className="relative w-full max-w-[420px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  placeholder="Search anything.."
                  className="w-full rounded-full bg-white border border-slate-200 pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-200"
                />
              </div>
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-3">
              <button className="rounded-full bg-white border border-slate-200 px-4 py-2 text-sm flex items-center gap-2 hover:bg-slate-50">
                <Calendar size={16} />
                Date Range
                <ChevronDown size={16} className="text-slate-500" />
              </button>

              <button className="rounded-full bg-white border border-slate-200 px-4 py-2 text-sm flex items-center gap-2 hover:bg-slate-50">
                <Filter size={16} />
                Filter
                <ChevronDown size={16} className="text-slate-500" />
              </button>

              <button className="rounded-full bg-[#1f6fb2] text-white px-4 py-2 text-sm flex items-center gap-2 hover:opacity-95">
                <Download size={16} />
                Report
                <ChevronDown size={16} className="text-white/80" />
              </button>

              <button className="rounded-full bg-white border border-slate-200 p-2 hover:bg-slate-50">
                <Bell size={18} className="text-slate-600" />
              </button>

              <button className="rounded-full bg-white border border-slate-200 px-3 py-2 text-sm flex items-center gap-2 hover:bg-slate-50">
                <span className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center font-semibold text-slate-700">
                  A
                </span>
                Admin-1
                <ChevronDown size={16} className="text-slate-500" />
              </button>
            </div>
          </div>

          {/* Title Row */}
          <div className="mt-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Overview</h2>
          </div>
        </div>

        {/* Main Grid */}
        <div className="px-6 py-6 space-y-6">
          {/* Row 1: small cards + Active Vehicles */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: 4 stat cards */}
            <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {statCards.map((c, idx) => (
                <div key={idx} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm text-slate-500">{c.title}</p>
                      <p className="mt-1 text-2xl font-semibold text-slate-900">{c.value}</p>
                    </div>
                    <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center">
                      <c.icon className="text-slate-600" size={20} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Right: Active Vehicles donut + breakdown */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Active Vehicles</h3>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 items-center">
                <div className="w-[140px] h-[140px] mx-auto">
                  <CircularProgressbarWithChildren
                    value={72} // just for ring fill look
                    strokeWidth={10}
                    styles={buildStyles({
                      pathColor: "#41b37e",
                      trailColor: "#f2c94c",
                    })}
                  >
                    <div className="text-center">
                      <div className="text-2xl font-semibold text-slate-900">{activeVehiclesTotal}</div>
                    </div>
                  </CircularProgressbarWithChildren>
                  <p className="text-[11px] text-slate-400 text-center mt-2">Last update a min ago</p>
                </div>

                <div className="space-y-5">
                  <div>
                    <p className="text-sm font-medium text-slate-700">Own Vehicles</p>
                    <p className="text-sm text-slate-900 mt-1">{ownVehicles}</p>
                    <div className="mt-3 h-[1px] bg-slate-200" />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-slate-700">Supplier Vehicles</p>
                    <p className="text-sm text-slate-900 mt-1">{supplierVehicles}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Row 2: Bookings donut + Trend chart */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Bookings</h3>
                <p className="text-xs text-slate-400 mt-1">Last update a min ago</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
              {/* left donut */}
              <div className="flex items-center justify-center">
                <div className="w-[170px]">
                  <CircularProgressbarWithChildren
                    value={bookingMixPercent}
                    strokeWidth={10}
                    styles={buildStyles({
                      pathColor: "#41b37e",
                      trailColor: "#e5e7eb",
                    })}
                  >
                    <div className="text-center">
                      <div className="text-xl font-semibold text-slate-900">
                        {bookingMixPercent.toFixed(1)}%
                      </div>
                      <div className="text-xs text-slate-400 mt-1">Instant share</div>
                    </div>
                  </CircularProgressbarWithChildren>

                  <div className="mt-5 space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#f2c94c]" />
                      <span className="text-slate-600">Outstation</span>
                      <span className="ml-auto text-slate-900">{bookingMix.outstation.toFixed(2)}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#d26b4a]" />
                      <span className="text-slate-600">Instant</span>
                      <span className="ml-auto text-slate-900">{bookingMix.instant.toFixed(2)}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-[#41b37e]" />
                      <span className="text-slate-600">Regular</span>
                      <span className="ml-auto text-slate-900">{bookingMix.regular.toFixed(2)}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* right line chart */}
              <div className="lg:col-span-2 h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="outstation" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="instant" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="regular" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Row 3: Monthly bookings + Invoice status (your real data) */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Monthly bookings chart */}
            <div className="xl:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">
                  Monthly Bookings <span className="text-xs text-slate-400 ml-2">({yearRange})</span>
                </h3>
              </div>

              <div className="mt-4 h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={bookingData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="totalBookings" strokeWidth={3} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Invoice status donut */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">Invoice Status</h3>
              </div>

              <div className="mt-6 flex flex-col items-center gap-5">
                <div className="w-[160px] h-[160px]">
                  <CircularProgressbarWithChildren
                    value={completedPercentage}
                    strokeWidth={10}
                    styles={buildStyles({
                      pathColor: "#41b37e",
                      trailColor: "#f2c94c",
                      textColor: "#111827",
                    })}
                  >
                    <div className="text-center">
                      <p className="text-xl font-semibold text-slate-900">
                        {completedPercentage.toFixed(1)}%
                      </p>
                      <p className="text-xs text-slate-400 mt-1">Completed</p>
                    </div>
                  </CircularProgressbarWithChildren>
                </div>

                <div className="w-full space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#41b37e]" />
                    <span className="text-slate-600">Completed</span>
                    <span className="ml-auto font-medium text-slate-900">
                      {completedPercentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-[#f2c94c]" />
                    <span className="text-slate-600">Pending</span>
                    <span className="ml-auto font-medium text-slate-900">
                      {pendingPercentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </PageLayout>
  );
};

export default Dashboard;
