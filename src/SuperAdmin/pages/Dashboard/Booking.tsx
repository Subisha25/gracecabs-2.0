import React, { useMemo, useState } from "react";
import PageLayout from "../../../components/PageLayout";
import {
  Calendar,
  Filter,
  Download,
  ChevronDown,
  Plus,
  Search,
  ArrowLeft,
  Building2,
  MapPin,
  Gauge,
  Car,
  CheckCircle2,
  Clock3,
  Wifi,
} from "lucide-react";

type RequestBooking = {
  id: string;
  timeLabel: string; // Today / Tomorrow
  timeValue: string; // "Today, 12:25 PM"
  company: string;
  from: string;
  to: string;
  kmRange: string; // "35 - 5 KM"
  priceRange: string; // "45 - 55 Mins"
  tripType: string; // Round Trip / Single Trip
  packageName: string; // Sedan / SUV / Swift
  tag: "Immediate" | "Scheduled";
};

type BookingRow = {
  id: string;
  bookingId: string;
  dateTime: string;
  package: string;
  tripType: string;
  company: string;
  vehicle: string;
  status: "Completed" | "Upcoming" | "Active";
};

const StatusPill = ({ status }: { status: BookingRow["status"] }) => {
  const cls =
    status === "Completed"
      ? "bg-orange-100 text-orange-700"
      : status === "Upcoming"
      ? "bg-yellow-100 text-yellow-700"
      : "bg-green-100 text-green-700";
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${cls}`}>
      {status}
    </span>
  );
};

const StatCard = ({
  title,
  value,
  icon,
  rightSlot,
}: {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  rightSlot?: React.ReactNode;
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="w-11 h-11 rounded-full bg-slate-50 flex items-center justify-center">
          {icon}
        </div>
        <div>
          <div className="text-xs text-slate-500">{title}</div>
          <div className="text-2xl font-semibold text-slate-900">{value}</div>
        </div>
      </div>
      {rightSlot}
    </div>
  );
};

const RequestCard = ({ item }: { item: RequestBooking }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-4 min-w-[320px]">
      {/* header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[11px] text-slate-400">{item.id}</div>
          <div className="text-[11px] text-slate-400">{item.timeValue}</div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className="text-[11px] text-slate-400">{item.timeLabel}</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
              item.tag === "Immediate"
                ? "bg-orange-100 text-orange-700"
                : "bg-blue-100 text-blue-700"
            }`}
          >
            {item.tag}
          </span>
        </div>
      </div>

      {/* company */}
      <div className="mt-2 font-semibold text-slate-900 text-sm">
        {item.company}
      </div>

      {/* route */}
      <div className="mt-3 space-y-2">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          <span className="truncate">{item.from}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <span className="w-2 h-2 rounded-full bg-orange-500" />
          <span className="truncate">{item.to}</span>
        </div>
      </div>

      {/* meta */}
      <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] text-slate-500">
        <div className="flex items-center gap-1">
          <Gauge size={14} className="text-slate-400" />
          {item.kmRange}
        </div>
        <div className="flex items-center gap-1">
          <Wifi size={14} className="text-slate-400" />
          {item.priceRange}
        </div>
        <div className="flex items-center gap-1">
          <Car size={14} className="text-slate-400" />
          {item.packageName}
        </div>
      </div>

      <div className="mt-2 text-[11px] text-slate-500">
        Trip Type: <span className="font-medium text-slate-700">{item.tripType}</span>
      </div>

      {/* actions */}
      <div className="mt-4 flex items-center justify-between gap-3">
        <button className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
          Cancel Request
        </button>
        <button className="w-full rounded-xl bg-[#1f6fb2] px-3 py-2 text-xs font-semibold text-white hover:opacity-95">
          Assign Cab
        </button>
      </div>
    </div>
  );
};

const Bookings: React.FC = () => {
  // ---- Dummy header stats (replace with your API values) ----
  const totalBookings = 42;
  const upcomingCount = 25;
  const completedCount = 68;

  // ---- Tabs ----
  type Tab = "All Bookings" | "Upcoming" | "Completed";
  const [tab, setTab] = useState<Tab>("All Bookings");
  const [search, setSearch] = useState("");

  const requestBookings: RequestBooking[] = useMemo(
    () => [
      {
        id: "1492930291",
        timeLabel: "Today",
        timeValue: "Today, 12:25 PM",
        company: "Danish Business Services Pvt Ltd",
        from: "Danish Office",
        to: "Narayan Navas, Anna Nagar",
        kmRange: "35 - 5 KM",
        priceRange: "45 - 55 Mins",
        tripType: "Round Trip",
        packageName: "Sedan",
        tag: "Immediate",
      },
      {
        id: "1492930308",
        timeLabel: "Tomorrow",
        timeValue: "Today, 1:30 AM",
        company: "Steel Strips Wheels Pvt Ltd",
        from: "Danish Office",
        to: "Narayan Navas, Anna Nagar",
        kmRange: "60 KM",
        priceRange: "45 - 55 Mins",
        tripType: "Round Trip",
        packageName: "SUV",
        tag: "Scheduled",
      },
      {
        id: "1492930315",
        timeLabel: "Tomorrow",
        timeValue: "Today, 10:55 PM",
        company: "MacWell Pvt Ltd",
        from: "Danish Office",
        to: "Narayan Navas, Anna Nagar",
        kmRange: "28 KM",
        priceRange: "35 - 40 Mins",
        tripType: "Single Trip",
        packageName: "Swift",
        tag: "Scheduled",
      },
    ],
    []
  );

  const rows: BookingRow[] = useMemo(
    () => [
      {
        id: "1",
        bookingId: "1492930291",
        dateTime: "23-04-24 17:53",
        package: "PKG50KM",
        tripType: "Round Trip",
        company: "Data Patterns (India) Ltd.",
        vehicle: "Sedan - TN01AB5269 (Grace Cabs Pvt Ltd)",
        status: "Completed",
      },
      {
        id: "2",
        bookingId: "1492930290",
        dateTime: "23-04-24 16:28",
        package: "PKG25KM",
        tripType: "Single Trip",
        company: "Danish Business Services Pvt Ltd",
        vehicle: "Swift - TN06PK3671 (Majith Travels)",
        status: "Upcoming",
      },
      {
        id: "3",
        bookingId: "1492930289",
        dateTime: "23-04-24 13:02",
        package: "PKGMP-F",
        tripType: "Regular",
        company: "Steel Strips Wheels Pvt Ltd",
        vehicle: "Swift - TN06PK3671 (Majith Travels)",
        status: "Active",
      },
      {
        id: "4",
        bookingId: "1492930288",
        dateTime: "23-04-24 12:27",
        package: "PKG15KM",
        tripType: "Single Trip",
        company: "Data Patterns (India) Ltd.",
        vehicle: "Swift - TN06PK3671 (Majith Travels)",
        status: "Completed",
      },
      {
        id: "5",
        bookingId: "1492930287",
        dateTime: "23-04-24 11:46",
        package: "PKG10KM",
        tripType: "Round Trip",
        company: "Steel Strips Wheels Pvt Ltd",
        vehicle: "Swift - TN06PK3671 (Majith Travels)",
        status: "Upcoming",
      },
      {
        id: "6",
        bookingId: "1492930286",
        dateTime: "23-04-24 10:39",
        package: "PKG150KM",
        tripType: "Round Trip",
        company: "Danish Business Services Pvt Ltd",
        vehicle: "Swift - TN06PK3671 (Majith Travels)",
        status: "Active",
      },
    ],
    []
  );

  const filteredRows = useMemo(() => {
    let data = [...rows];

    if (tab === "Upcoming") data = data.filter((r) => r.status === "Upcoming");
    if (tab === "Completed") data = data.filter((r) => r.status === "Completed");

    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter(
        (r) =>
          r.bookingId.toLowerCase().includes(q) ||
          r.company.toLowerCase().includes(q) ||
          r.vehicle.toLowerCase().includes(q) ||
          r.package.toLowerCase().includes(q)
      );
    }
    return data;
  }, [rows, tab, search]);

  return (
    <PageLayout>
      <div className="min-h-screen bg-[#f6f7fb]">
        {/* Top header row */}
        <div className="px-6 pt-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <button className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-50">
                <ArrowLeft size={18} className="text-slate-600" />
              </button>
              <h2 className="text-base font-semibold text-slate-900">Bookings</h2>
            </div>

            <div className="flex items-center gap-3 flex-wrap">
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
            </div>
          </div>

          {/* Stats row */}
          <div className="mt-5 grid grid-cols-1 lg:grid-cols-3 gap-5">
            <StatCard
              title="Total Bookings"
              value={totalBookings}
              icon={<Building2 size={18} className="text-slate-600" />}
              rightSlot={
                <button className="rounded-full bg-[#1f6fb2] text-white px-4 py-2 text-sm font-semibold flex items-center gap-2 hover:opacity-95">
                  <Plus size={16} />
                  Add New Booking
                </button>
              }
            />
            <StatCard
              title="Upcoming"
              value={upcomingCount}
              icon={<Clock3 size={18} className="text-slate-600" />}
            />
            <StatCard
              title="Completed"
              value={completedCount}
              icon={<CheckCircle2 size={18} className="text-slate-600" />}
            />
          </div>
        </div>

        <div className="px-6 py-6 space-y-6">
          {/* Request Bookings section */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-slate-900">
                Request Bookings (5)
              </div>
              <button className="text-xs font-semibold text-[#1f6fb2] hover:underline">
                View All
              </button>
            </div>

            <div className="mt-4 flex gap-4 overflow-x-auto pb-2">
              {requestBookings.map((r) => (
                <RequestCard key={r.id} item={r} />
              ))}
            </div>
          </div>

          {/* Booking List section */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="text-sm font-semibold text-slate-900">Booking List</div>

              <div className="flex items-center gap-3 flex-wrap">
                {/* Search */}
                <div className="relative w-[260px]">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search trips"
                    className="w-full rounded-full bg-white border border-slate-200 pl-9 pr-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-200"
                  />
                </div>

                <button className="rounded-full bg-white border border-slate-200 px-4 py-2 text-sm flex items-center gap-2 hover:bg-slate-50">
                  <Calendar size={16} />
                  Sort
                  <ChevronDown size={16} className="text-slate-500" />
                </button>

                <button className="rounded-full bg-white border border-slate-200 px-4 py-2 text-sm flex items-center gap-2 hover:bg-slate-50">
                  <Filter size={16} />
                  Filter
                  <ChevronDown size={16} className="text-slate-500" />
                </button>
              </div>
            </div>

            {/* Tabs */}
            <div className="mt-4 flex items-center gap-8 border-b border-slate-200">
              {(["All Bookings", "Upcoming", "Completed"] as Tab[]).map((t) => {
                const active = tab === t;
                return (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`pb-3 text-sm font-semibold ${
                      active ? "text-[#1f6fb2] border-b-2 border-[#1f6fb2]" : "text-slate-500"
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>

            {/* Table */}
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-[980px] w-full text-sm">
                <thead>
                  <tr className="text-xs text-slate-500">
                    <th className="text-left py-3 px-3 w-10">
                      <input type="checkbox" />
                    </th>
                    <th className="text-left py-3 px-3">Booking ID</th>
                    <th className="text-left py-3 px-3">Booking Date</th>
                    <th className="text-left py-3 px-3">Package</th>
                    <th className="text-left py-3 px-3">Trip Type</th>
                    <th className="text-left py-3 px-3">Company</th>
                    <th className="text-left py-3 px-3">Vehicle</th>
                    <th className="text-left py-3 px-3">Status</th>
                    <th className="text-left py-3 px-3">More</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredRows.map((r) => (
                    <tr key={r.id} className="border-t border-slate-100">
                      <td className="py-3 px-3">
                        <input type="checkbox" />
                      </td>
                      <td className="py-3 px-3 font-medium text-slate-900">{r.bookingId}</td>
                      <td className="py-3 px-3 text-slate-700">{r.dateTime}</td>
                      <td className="py-3 px-3 text-slate-700">{r.package}</td>
                      <td className="py-3 px-3 text-slate-700">{r.tripType}</td>
                      <td className="py-3 px-3 text-slate-700">{r.company}</td>
                      <td className="py-3 px-3 text-slate-700">{r.vehicle}</td>
                      <td className="py-3 px-3">
                        <StatusPill status={r.status} />
                      </td>
                      <td className="py-3 px-3">
                        <button className="text-[#1f6fb2] font-semibold text-xs hover:underline">
                          View
                        </button>
                      </td>
                    </tr>
                  ))}

                  {filteredRows.length === 0 && (
                    <tr>
                      <td colSpan={9} className="py-10 text-center text-slate-500">
                        No bookings found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Footer */}
            <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
              <span>Showing {filteredRows.length} results</span>
              <div className="flex items-center gap-2">
                <button className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50">
                  Prev
                </button>
                <button className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50">
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default Bookings;
