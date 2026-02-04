import React, { useState, useEffect } from "react";
import { ChevronDown, ChevronUp, Plus, Minus, CarFront } from "lucide-react";
import axiosInstance from "../../../utils/axiosInstance"; // adjust path if needed
import TravelHeader from "./header";
import Footer from "./Footer";
import config from "../../../config/config";

interface Vehicle {
  vehicleId: number;
  vehicleName: string;
  vehicleImg: string;
  localPerHour: number | null;
  localPerKm: number | null;
  OutstationPerKm: number | null;
  OSDriverBata: number | null;
  availableStatus: boolean;
}

interface VehicleType {
  vehicleTypeId: number;
  vehicleType: string;
  AdvanceBookingHours: number;
  seatCapacity: number;
  vehicles: Vehicle[];
}

const VehicleDetails: React.FC = () => {
  const [vehicleTypes, setVehicleTypes] = useState<VehicleType[]>([]);
  const [openId, setOpenId] = useState<number | null>(null);
  const [showDetails, setShowDetails] = useState<number | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Fetch data from backend
const fetchVehicleData = async () => {
  try {
    setLoading(true);
    const response = await axiosInstance.get("/vehicleType/vehicleTypeWithVehicles");
    if (response.data.success) {
      // Normalize key name
      const formattedData = response.data.data.map((item: any) => ({
        ...item,
        vehicles: item.vehicle || [], // rename 'vehicle' → 'vehicles'
      }));
      setVehicleTypes(formattedData);
    }
  } catch (error) {
    console.error("Error fetching vehicle types:", error);
  } finally {
    setLoading(false);
  }
};


  useEffect(() => {
    fetchVehicleData();
  }, []);
const buildImageUrl = (filenameOrUrl: string) => {
  if (!filenameOrUrl) return "";
  if (/^https?:\/\//i.test(filenameOrUrl)) return filenameOrUrl;
    const BASE_URL = config.baseurl.apibaseurl;
  const baseUrl = axiosInstance.defaults.baseURL
    ? axiosInstance.defaults.baseURL.replace(/\/api\/?$/, "")
    : BASE_URL;

  return `${baseUrl}/uploads/vehicleImg/${filenameOrUrl}`;
};

  const toggleAccordion = (id: number) => {
    setOpenId(openId === id ? null : id);
    setShowDetails(null);
  };

  const toggleTable = (id: number) => {
    setShowDetails(showDetails === id ? null : id);
  };

  return (
    <>
      <TravelHeader />
      <div className="max-w-6xl mx-auto mt-10 px-4">
        <h2 className="text-3xl font-semibold text-gray-800 mb-6">
          Vehicle Types
        </h2>

        {loading ? (
          <p className="text-center text-gray-500">Loading vehicle data...</p>
        ) : vehicleTypes.length === 0 ? (
          <p className="text-center text-gray-500">No vehicle types found.</p>
        ) : (
          vehicleTypes.map((v) => (
            <div
              key={v.vehicleTypeId}
              className="mb-4 border border-gray-300 rounded-md shadow-sm"
            >
              {/* Accordion Header */}
              <button
                onClick={() => toggleAccordion(v.vehicleTypeId)}
                className="flex justify-between items-center w-full bg-[#275981] text-white px-4 py-3 rounded-t-md focus:outline-none"
              >
                <div className="flex items-center space-x-2">
                  <CarFront className="w-5 h-5" />
                  <span className="font-medium">{v.vehicleType}</span>
                  <span className="text-sm font-light">
                    - Advance Booking Hours : {v.AdvanceBookingHours}
                  </span>
                </div>
                {openId === v.vehicleTypeId ? (
                  <ChevronUp className="w-5 h-5" />
                ) : (
                  <ChevronDown className="w-5 h-5" />
                )}
              </button>

              {/* Accordion Content */}
          {openId === v.vehicleTypeId && (
  <div className="border-t border-gray-300 bg-gray-50 p-4">
    <div
      className="flex justify-between items-center bg-white p-4 border border-gray-200 rounded-md cursor-pointer"
      onClick={() => toggleTable(v.vehicleTypeId)}
    >
      <span className="text-gray-700 font-medium">Vehicle Details</span>
      {showDetails === v.vehicleTypeId ? (
        <Minus className="w-5 h-5 text-gray-500" />
      ) : (
        <Plus className="w-5 h-5 text-gray-500" />
      )}
    </div>

    {/* Expanded Table */}
    {showDetails === v.vehicleTypeId && v.vehicles && v.vehicles.length > 0 && (
      <div className="overflow-x-auto mt-4">
        <table className="min-w-full border border-gray-300 bg-white">
          {/* <thead className="bg-gray-100 text-gray-700">
            <tr>
              <th className="border px-4 py-2 text-left w-60">Vehicle</th>
              <th className="border px-4 py-2 text-center">Local Per Hour ₹</th>
              <th className="border px-4 py-2 text-center">Local Per Km ₹</th>
              <th className="border px-4 py-2 text-center">OutStation Per Km ₹</th>
              <th className="border px-4 py-2 text-center">OutStation Driver Batta ₹</th>
            </tr>
          </thead> */}
          <tbody>
            {v.vehicles.map((r: any) => (
              <tr key={r.vehicleId} className="border-t">
                <td className="border px-4 py-3">
                  <div>
                    <p className="text-blue-600 font-medium mb-2">
                      {r.vehicleName}
                    </p>
                  {r.vehicleImg && Array.isArray(r.vehicleImg) && r.vehicleImg.length > 0 && (
  <img
    src={buildImageUrl(r.vehicleImg[0])}
    alt={r.vehicleName}
    className="w-40 h-28 object-cover border rounded"
  />
)}

                  </div>
                </td>
                {/* <td className="border px-4 py-3 text-center">
                  {r.localPerHour ?? "-"}
                </td>
                <td className="border px-4 py-3 text-center">
                  {r.localPerKm ?? "-"}
                </td>
                <td className="border px-4 py-3 text-center">
                  {r.OutstationPerKm ?? "-"}
                </td>
                <td className="border px-4 py-3 text-center">
                  {r.OSDriverBata ?? "-"}
                </td> */}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}

    {/* No Vehicles */}
    {showDetails === v.vehicleTypeId &&
      (!v.vehicles || v.vehicles.length === 0) && (
        <p className="mt-4 text-center text-gray-500">
          No vehicles found for this type.
        </p>
      )}
  </div>
)}

            </div>
          ))
        )}
      </div>
      <Footer/>
    </>
  );
};

export default VehicleDetails;
