import React, { useEffect, useState } from "react";
import { Mail, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import axiosInstance from "../../../utils/axiosInstance";
import gracelogo from "../../../assets/logo.png";
import config from "../../../../src/config/config";

const UserLoginHeader: React.FC = () => {
  const [companyLogo, setCompanyLogo] = useState<string | null>(null);
   const BASE_URL = config.baseurl.apibaseurl;

  useEffect(() => {
    const logo = localStorage.getItem("companyLogo");
    if (logo) {
      setCompanyLogo(logo);
    }
  }, []);

  return (
    <header className="w-full bg-white shadow-sm">
      {/* 🔝 Top bar */}
      <div className="w-full bg-[#f8f9fa] border-b border-gray-200 text-sm">
        <div className="container mx-auto px-4 py-1 flex justify-between items-center text-gray-700">
          <div className="flex items-center space-x-2">
            <Mail size={14} className="text-green-600" />
            <span className="text-[13px]">traveldesk@gracecabs.com</span>
          </div>

          <div className="flex items-center space-x-2">
            <Phone size={14} className="text-green-600" />
            <span className="text-[13px]">+91 98417 22675</span>
          </div>
        </div>
      </div>

      {/* 🟩 Logos Row */}
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
  <div>
          <Link to="/">
            <img
              src={gracelogo}
              alt="Grace Cabs Logo"
              className="h-12 object-contain cursor-pointer"
            />
          </Link>
        </div>

        {/* ⬅️ Left : Company Logo */}
        <div>
         {companyLogo && (
  <img
    src={`${BASE_URL}/uploads/companyLogo/${companyLogo}`}
    alt="Company Logo"
    className="h-12 object-contain"
  />
)}

        </div>

      
      </div>
    </header>
  );
};

export default UserLoginHeader;


