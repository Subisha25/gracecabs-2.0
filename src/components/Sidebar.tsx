import React, { useMemo, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChartPie,
  faClipboardList,
  faUsers,
  faBoxOpen,
  faTruck,
  faCar,
  faIdCard,
  faHeadset,
  faReceipt,
  faChevronDown,
  faChevronRight,
  faGear,
  faCircleQuestion,
} from "@fortawesome/free-solid-svg-icons";

import Icon from "../assets/images/icon.png";

type Item = {
  label: string;
  path?: string;
  icon: any;
  children?: Item[];
};

const Sidebar: React.FC = () => {
  const location = useLocation();

  const menuTop: Item[] = useMemo(
    () => [
      { label: "Overview", path: "/dashboard", icon: faChartPie },
      { label: "Bookings", path: "/bookings", icon: faClipboardList },
      { label: "Customers", path: "/customers", icon: faUsers },
      { label: "Packages", path: "/packages", icon: faBoxOpen },
      { label: "Suppliers", path: "/suppliers", icon: faTruck },
      { label: "Vehicles", path: "/vehicles", icon: faCar },
      { label: "Drivers", path: "/drivers", icon: faIdCard },
      { label: "Supporters", path: "/supporters", icon: faHeadset },
      { label: "TAX", path: "/tax", icon: faReceipt },
      {
        label: "Payments",
        icon: faReceipt,
        children: [
          { label: "Payment List", path: "/payments/list", icon: faReceipt },
          { label: "Payment Pending", path: "/payments/pending", icon: faReceipt },
        ],
      },
    ],
    []
  );

  const menuBottom: Item[] = useMemo(
    () => [
      { label: "Settings", path: "/settings", icon: faGear },
      { label: "Support", path: "/support", icon: faCircleQuestion },
    ],
    []
  );

  // open Payments if any child route active
  const paymentsActive = useMemo(() => {
    const payments = menuTop.find((m) => m.label === "Payments");
    return (
      !!payments?.children?.some((c) => c.path && location.pathname.startsWith(c.path)) ||
      location.pathname.startsWith("/payments")
    );
  }, [location.pathname, menuTop]);

  const [openPayments, setOpenPayments] = useState<boolean>(paymentsActive);

  const pillBase =
    "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200";
  const iconBase = "text-[15px]";

  const renderLink = (item: Item) => {
    return (
      <NavLink
        to={item.path || "#"}
        className={({ isActive }) =>
          [
            pillBase,
            isActive
              ? "bg-[#1f6fb2] text-white shadow-sm"
              : "text-[#0f172a] hover:bg-[#f1f5f9]",
          ].join(" ")
        }
      >
        <span
          className={[
            "w-8 h-8 rounded-lg flex items-center justify-center",
            "bg-transparent",
          ].join(" ")}
        >
          <FontAwesomeIcon icon={item.icon} className={iconBase} />
        </span>
        <span className="text-[15px] font-medium">{item.label}</span>
      </NavLink>
    );
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-[260px] bg-white border-r border-slate-200">
      {/* Logo */}
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-center gap-3">
          <img src={Icon} alt="logo" className="h-10 w-10 rounded-md" />
          <div className="leading-tight">
            <div className="text-[18px] font-baloo font-semibold text-slate-900">PRRCabs</div>
          </div>
        </div>
      </div>

      {/* Menu */}
      <div className="px-4">
        <div className="space-y-1">
          {menuTop.map((item) => {
            if (!item.children?.length) {
              return <div key={item.label}>{renderLink(item)}</div>;
            }

            // Payments dropdown (screenshot la irukura maadhiri)
            const isOpen = openPayments;

            return (
              <div key={item.label} className="space-y-1">
                <button
                  type="button"
                  onClick={() => setOpenPayments((p) => !p)}
                  className={[
                    pillBase,
                    paymentsActive
                      ? "text-[#0f172a] hover:bg-[#f1f5f9]"
                      : "text-[#0f172a] hover:bg-[#f1f5f9]",
                  ].join(" ")}
                >
                  <span className="w-8 h-8 rounded-lg flex items-center justify-center">
                    <FontAwesomeIcon icon={item.icon} className={iconBase} />
                  </span>

                  <span className="flex-1 text-left text-[15px] font-medium">
                    {item.label}
                  </span>

                  <FontAwesomeIcon
                    icon={isOpen ? faChevronDown : faChevronRight}
                    className="text-[12px] text-slate-500"
                  />
                </button>

                {isOpen && (
                  <div className="ml-11 space-y-1">
                    {item.children.map((child) => (
                      <NavLink
                        key={child.label}
                        to={child.path || "#"}
                        className={({ isActive }) =>
                          [
                            "w-full flex items-center gap-3 px-4 py-2 rounded-xl transition-all duration-200",
                            isActive
                              ? "bg-[#1f6fb2] text-white"
                              : "text-[#0f172a] hover:bg-[#f1f5f9]",
                          ].join(" ")
                        }
                      >
                        <FontAwesomeIcon icon={child.icon} className="text-[13px]" />
                        <span className="text-[14px] font-medium">{child.label}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Divider */}
        <div className="my-4 border-t border-slate-200" />

        {/* Bottom menu */}
        <div className="space-y-1">
          {menuBottom.map((item) => (
            <div key={item.label}>{renderLink(item)}</div>
          ))}
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
