
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import axiosInstance from "../../../../utils/axiosInstance";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCalendarAlt } from "@fortawesome/free-solid-svg-icons";
import { showToast, AlertContainer } from "../../../../components/AlertBox";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

// Interfaces
interface City {
  cityId: string;
  pickupCity: string;
}

interface VehicleType {
  vehicleTypeId: string;
  vehicleType: string;
}

interface VehicleModelItem {
  vehicleMasterId: string;
  vehicleTypeId: string;
  vehicleModelName: string;
  vehicleNumber: string;
  vehicleId: string;
}

type VehicleModelsApiResp =
  | {
      message?: string;
      vehicleType?: any;
      total?: number;
      items: VehicleModelItem[];
      grouped?: any[];
    }
  | {
      data: {
        message?: string;
        vehicleType?: any;
        total?: number;
        items: VehicleModelItem[];
        grouped?: any[];
      };
    };

interface FullOrderDetails {
  bookingId: string;
  bookingCode: string;
  bookingDate: string;
  pickupPoint: string;
  pickupCity: string;
  pickupArea: string;
  dropPoint: string;

  carType?: string;
  vehicleTypeId: string;

  vehicleId?: string;
  vehicleMasterId?: string;

  vehicle?: {
    vehicleId?: string;
    vehicleMaster?: {
      vehicleMasterId?: string;
      vehicleModelName?: string;
      vehicleNumber?: string;
    };
  };

  pickupStation?: string;
  pickupAirport?: string;
  trainNumber?: string;
  flightNo?: string;
}

const formatFromISO = (isoString: string | null) => {
  if (!isoString) return "";
  const date = new Date(isoString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${day}/${month}/${year} ${hours}:${minutes} ${ampm}`;
};

const EditClosePendingOrder: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();

  const [pickupPoint, setPickupPoint] = useState<string>("Local city use");
  const [formData, setFormData] = useState({
    bookingCode: "",
    orderDate: "",
    pickupDate: null as Date | null,
    pickupCity: "",
    pickupArea: "",
    dropArea: "",
    destinationCity: "",
    carType: "", // vehicleTypeId
    pickupStation: "",
    pickupAirport: "",
    trainNumber: "",
    
  // ✅ Add these
  bookingFor: "Self",        // "Self" | "On behalf of"
  onBehalfOf: "",  
  });

  const [areaType, setAreaType] = useState<"pickupArea" | "preDefinedArea">("pickupArea");
  const [cities, setCities] = useState<City[]>([]);
  const [loadingCities, setLoadingCities] = useState(true);

  const [carTypes, setCarTypes] = useState<VehicleType[]>([]);
  const [loadingCars, setLoadingCars] = useState(true);

  const [loadingOrder, setLoadingOrder] = useState(true);

  // ✅ Vehicle list by vehicleTypeId
  const [vehicleItems, setVehicleItems] = useState<VehicleModelItem[]>([]);
  const [loadingVehicleItems, setLoadingVehicleItems] = useState(false);

  // ✅ Selected vehicle (single dropdown)
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [selectedVehicleMasterId, setSelectedVehicleMasterId] = useState<string>("");
  const [selectedVehicleModelName, setSelectedVehicleModelName] = useState<string>("");

  // ✅ stale request guard
  const vehicleFetchReqId = useRef(0);

  // Lists
  const pickupPointsList = ["Local city use", "Outstation", "Airport", "Railway station"];
  const pickupStations = ["Central Station", "Egmore", "Tambaram"];
  const airports = ["Chennai Airport", "Bangalore Airport", "Mumbai Airport"];
  const destinationCities = ["Coimbatore", "Madurai", "Trichy", "Salem"];
  const predefinedAreas = ["Anna Nagar", "T Nagar", "Adyar", "Velachery"];

  // Fetch pickup cities
  useEffect(() => {
    const fetchPickupCities = async () => {
      setLoadingCities(true);
      try {
        const res = await axiosInstance.get<{ data: City[] }>("/city/listCity?status=0");
        setCities(Array.isArray(res.data.data) ? res.data.data : []);
      } catch (error) {
        console.error("Error fetching pickup cities:", error);
        setCities([]);
      } finally {
        setLoadingCities(false);
      }
    };
    fetchPickupCities();
  }, []);

  // Fetch vehicle types
  useEffect(() => {
    const fetchCarTypes = async () => {
      setLoadingCars(true);
      try {
        const res = await axiosInstance.get<{ data: VehicleType[] }>("/vehicleType/getAllVehicleType");
        setCarTypes(Array.isArray(res.data.data) ? res.data.data : []);
      } catch (error) {
        console.error("Error fetching vehicle types:", error);
        setCarTypes([]);
      } finally {
        setLoadingCars(false);
      }
    };
    fetchCarTypes();
  }, []);

  // ✅ Robust extractor for API shapes
  const extractItems = (resp: VehicleModelsApiResp): VehicleModelItem[] => {
    const anyResp: any = resp as any;
    // supports: {items: []} OR {data: {items: []}} OR axios {data: {items}} (already handled by axios)
    const items = anyResp?.items ?? anyResp?.data?.items ?? anyResp?.data?.data?.items;
    return Array.isArray(items) ? items : [];
  };

  // ✅ Fetch vehicles by vehicleTypeId (ONLY that type)
  const fetchVehicleModelsByType = async (vehicleTypeId: string) => {
    if (!vehicleTypeId) {
      setVehicleItems([]);
      return [];
    }

    // new request id
    const reqId = ++vehicleFetchReqId.current;

    setLoadingVehicleItems(true);
    try {
      // IMPORTANT: clear immediately to avoid mix UI
      setVehicleItems([]);

      const vmRes = await axiosInstance.get<VehicleModelsApiResp>(
        `/vehicle/vehicleType/${vehicleTypeId}/vehicle-models`
      );

      const items = extractItems(vmRes.data);

      // ignore stale responses
      if (reqId !== vehicleFetchReqId.current) return [];

      // extra safety: keep ONLY this vehicleTypeId
      const filtered = items.filter((x) => x.vehicleTypeId === vehicleTypeId);

      setVehicleItems(filtered);
      return filtered;
    } catch (e) {
      console.error("fetchVehicleModelsByType error:", e);
      if (reqId === vehicleFetchReqId.current) setVehicleItems([]);
      return [];
    } finally {
      if (reqId === vehicleFetchReqId.current) setLoadingVehicleItems(false);
    }
  };

  // ✅ when vehicle type changes → fetch list + reset selected vehicle
  useEffect(() => {
    const vtId = formData.carType;

    // reset selection + list
    setSelectedVehicleId("");
    setSelectedVehicleMasterId("");
    setSelectedVehicleModelName("");
    setVehicleItems([]);

    if (!vtId) return;

    fetchVehicleModelsByType(vtId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.carType]);

  // ✅ Sort vehicles for dropdown (model - number)
  const vehicleOptions = useMemo(() => {
    return vehicleItems
      .slice()
      .sort((a, b) =>
        `${a.vehicleModelName || ""}-${a.vehicleNumber || ""}`.localeCompare(
          `${b.vehicleModelName || ""}-${b.vehicleNumber || ""}`
        )
      );
  }, [vehicleItems]);

  // Fetch order details and populate form
  useEffect(() => {
    const fetchOrderDetails = async () => {
      if (!bookingId) {
        showToast("Booking ID not found in URL.", "error");
        setLoadingOrder(false);
        return;
      }

      setLoadingOrder(true);
      try {
        const response = await axiosInstance.post(`/order/getOrdersById`, { bookingId });
        const data: FullOrderDetails = response.data.data;

        const pickupCityObj = cities.find((city) => city.pickupCity === data.pickupCity);

        const carTypeId =
          data.vehicleTypeId || carTypes.find((c) => c.vehicleType === data.carType)?.vehicleTypeId || "";

        setFormData({
          bookingCode: data.bookingCode || "",
          orderDate: formatFromISO(data.bookingDate) || "",
          pickupDate: data.bookingDate ? new Date(data.bookingDate) : null,
          pickupCity: pickupCityObj?.cityId || "",
          pickupArea: data.pickupArea || "",
          dropArea: data.dropPoint || "",
          destinationCity: data.dropPoint || "",
          carType: carTypeId,
          pickupStation: data.pickupStation || "",
          pickupAirport: data.pickupAirport || "",
          trainNumber: data.trainNumber || data.flightNo || "",
          
  // ✅ On behalf mapping
  bookingFor: (data as any).behalfOfName ? "On behalf of" : "Self",
  onBehalfOf: (data as any).behalfOfName || "",
        });

        setPickupPoint(data.pickupPoint);

        if (predefinedAreas.includes(data.pickupArea)) setAreaType("preDefinedArea");
        else setAreaType("pickupArea");

        // ✅ preload vehicles for this type and select existing if present
        if (carTypeId) {
          const items = await fetchVehicleModelsByType(carTypeId);

          const existingVehicleId = data.vehicleId || data.vehicle?.vehicleId || "";
          const existingMasterId = data.vehicleMasterId || data.vehicle?.vehicleMaster?.vehicleMasterId || "";

          let selected: VehicleModelItem | undefined;

          if (existingVehicleId) selected = items.find((x) => x.vehicleId === existingVehicleId);
          if (!selected && existingMasterId) selected = items.find((x) => x.vehicleMasterId === existingMasterId);

          if (selected) {
            setSelectedVehicleId(selected.vehicleId);
            setSelectedVehicleMasterId(selected.vehicleMasterId);
            setSelectedVehicleModelName(selected.vehicleModelName || "Unknown Model");
          }
        }
      } catch (error) {
        console.error("Error fetching order details:", error);
        showToast("Failed to fetch order details. Please try again.", "error");
      } finally {
        setLoadingOrder(false);
      }
    };

    if (!loadingCities && !loadingCars) fetchOrderDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookingId, cities, carTypes, loadingCities, loadingCars]);

  // handlers
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleDateChange = (date: Date | null) => {
    setFormData((prevData) => ({ ...prevData, pickupDate: date }));
  };

  const handlePickupPointChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setPickupPoint(value);
    setFormData((prev) => ({
      ...prev,
      pickupArea: "",
      dropArea: "",
      destinationCity: "",
      pickupStation: "",
      pickupAirport: "",
      trainNumber: "",
    }));
    setAreaType("pickupArea");
  };

  const handleAreaTypeChange = (type: "pickupArea" | "preDefinedArea") => {
    setAreaType(type);
    setFormData((prevData) => ({ ...prevData, pickupArea: "" }));
  };

  // ✅ Single dropdown selection
  const handleVehicleSelect = (vehicleId: string) => {
    setSelectedVehicleId(vehicleId);

    const found = vehicleItems.find((x) => x.vehicleId === vehicleId);
    if (!found) {
      setSelectedVehicleMasterId("");
      setSelectedVehicleModelName("");
      return;
    }

    setSelectedVehicleMasterId(found.vehicleMasterId);
    setSelectedVehicleModelName(found.vehicleModelName || "Unknown Model");
  };

  const handleEditOrder = async () => {
    if (!bookingId) {
      showToast("Booking ID not found.", "error");
      return;
    }

    try {
      const pickupCityName = cities.find((city) => city.cityId === formData.pickupCity)?.pickupCity;
      const vehicleTypeName = carTypes.find((c) => c.vehicleTypeId === formData.carType)?.vehicleType;

      const payload: any = {
        bookingCode: formData.bookingCode,
        bookingDate: formData.pickupDate?.toISOString(),
        pickupCity: pickupCityName,
        pickupPoint: pickupPoint,
        pickupArea: formData.pickupArea,
        dropPoint: formData.dropArea || formData.destinationCity,
        pickupStation: formData.pickupStation,
        pickupAirport: formData.pickupAirport,
        trainNo: pickupPoint === "Railway station" ? formData.trainNumber : null,
        flightNo: pickupPoint === "Airport" ? formData.trainNumber : null,

        vehicleTypeId: formData.carType,
        carType: vehicleTypeName,
         behalfOfName:
    formData.bookingFor === "On behalf of" ? formData.onBehalfOf : null,
      };

      // selected vehicle
      if (selectedVehicleId) payload.vehicleId = selectedVehicleId;
      if (selectedVehicleMasterId) payload.vehicleMasterId = selectedVehicleMasterId;

      const res = await axiosInstance.put(`/order/editBooking/${bookingId}`, payload);
      showToast(res.data?.message || "Booking updated successfully.", "success");
    } catch (error) {
      console.error("Error updating booking:", error);
      const errorMessage =
        (error as any).response?.data?.message || "An error occurred while updating the booking.";
      showToast(errorMessage, "error");
    }
  };

  if (loadingOrder || loadingCities || loadingCars) {
    return <div className="text-center py-10">Loading...</div>;
  }

  const renderDynamicFields = () => {
    return (
      <>
        <tr>
          <td className="w-[150px] py-1 pr-2 text-[13px] font-medium text-green-700">Pickup City</td>
          <td className="py-1">
            <select
              name="pickupCity"
              className="w-full h-8 px-2 text-[13px] border border-gray-300 rounded-md shadow-sm outline-none focus:ring-1 focus:ring-green-500 disabled:bg-gray-200"
              value={formData.pickupCity}
              onChange={handleInputChange}
              disabled={loadingCities}
            >
              <option value="">Select Pickup City</option>
              {cities.map((city) => (
                <option key={city.cityId} value={city.cityId}>
                  {city.pickupCity}
                </option>
              ))}
            </select>
          </td>
          
        </tr>
        
<tr>
  <td className="w-[150px] py-1 pr-2 text-[13px] font-medium text-green-700 align-top">
    Booking On Behalf Of
  </td>
  <td className="py-1">
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-1 text-[13px]">
          <input
            type="radio"
            name="bookingFor"
            value="Self"
            checked={formData.bookingFor === "Self"}
            onChange={handleInputChange}
          />
          Self
        </label>

        <label className="flex items-center gap-1 text-[13px]">
          <input
            type="radio"
            name="bookingFor"
            value="On behalf of"
            checked={formData.bookingFor === "On behalf of"}
            onChange={handleInputChange}
          />
          On behalf of
        </label>
      </div>

      {formData.bookingFor === "On behalf of" && (
        <div className="flex items-center gap-2 mt-1">
          <span className="text-[13px] text-green-700 w-[90px]">Person Name</span>
          <input
            type="text"
            name="onBehalfOf"
            value={formData.onBehalfOf}
            onChange={handleInputChange}
            placeholder="Enter name"
            className="flex-1 h-8 px-2 text-[13px] border border-gray-300 rounded-md shadow-sm outline-none focus:ring-1 focus:ring-green-500"
          />
        </div>
      )}
    </div>
  </td>
</tr>


        {pickupPoint === "Airport" && (
          <>
            <tr>
              <td className="w-[150px] py-1 pr-2 text-[13px] font-medium text-green-700">Pickup Airport</td>
              <td className="py-1">
                <select
                  name="pickupAirport"
                  className="w-full h-8 px-2 text-[13px] border border-gray-300 rounded-md shadow-sm outline-none focus:ring-1 focus:ring-green-500"
                  value={formData.pickupAirport}
                  onChange={handleInputChange}
                >
                  <option value="">Select Airport</option>
                  {airports.map((airport) => (
                    <option key={airport} value={airport}>
                      {airport}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
            <tr>
              <td className="w-[150px] py-1 pr-2 text-[13px] font-medium text-green-700">Flight Number</td>
              <td className="py-1">
                <input
                  type="text"
                  name="trainNumber"
                  placeholder="Enter Flight Number"
                  value={formData.trainNumber}
                  onChange={handleInputChange}
                  className="w-full h-8 px-2 text-[13px] border border-gray-300 rounded-md shadow-sm outline-none focus:ring-1 focus:ring-green-500"
                />
              </td>
            </tr>
          </>
        )}

        {pickupPoint === "Railway station" && (
          <>
            <tr>
              <td className="w-[150px] py-1 pr-2 text-[13px] font-medium text-green-700">Pickup Station</td>
              <td className="py-1">
                <select
                  name="pickupStation"
                  className="w-full h-8 px-2 text-[13px] border border-gray-300 rounded-md shadow-sm outline-none focus:ring-1 focus:ring-green-500"
                  value={formData.pickupStation}
                  onChange={handleInputChange}
                >
                  <option value="">Select Station</option>
                  {pickupStations.map((station) => (
                    <option key={station} value={station}>
                      {station}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
            <tr>
              <td className="w-[150px] py-1 pr-2 text-[13px] font-medium text-green-700">Train Number</td>
              <td className="py-1">
                <input
                  type="text"
                  name="trainNumber"
                  placeholder="Enter Train Number"
                  value={formData.trainNumber}
                  onChange={handleInputChange}
                  className="w-full h-8 px-2 text-[13px] border border-gray-300 rounded-md shadow-sm outline-none focus:ring-1 focus:ring-green-500"
                />
              </td>
            </tr>
          </>
        )}

        {(pickupPoint === "Local city use" || pickupPoint === "Outstation") && (
          <tr>
            <td className="py-1 pr-2 text-[13px] font-medium text-green-700 align-top">Area</td>
            <td className="py-1">
              <div className="border border-gray-300 rounded p-2">
                <div className="flex items-center mb-1">
                  <input
                    type="radio"
                    id="pickupArea"
                    name="areaType"
                    value="pickupArea"
                    checked={areaType === "pickupArea"}
                    onChange={() => handleAreaTypeChange("pickupArea")}
                    className="mr-1"
                  />
                  <label htmlFor="pickupArea" className="text-[13px]">
                    Pick Up Area
                  </label>
                </div>

                {areaType === "pickupArea" ? (
                  <textarea
                    name="pickupArea"
                    value={formData.pickupArea}
                    onChange={handleInputChange}
                    placeholder="Please enter pick up area with land mark."
                    rows={3}
                    className="w-full px-2 py-1 text-[13px] border border-gray-300 rounded-md shadow-sm outline-none focus:ring-1 focus:ring-green-500"
                  />
                ) : (
                  <select
                    name="pickupArea"
                    value={formData.pickupArea}
                    onChange={handleInputChange}
                    className="w-full h-8 px-2 text-[13px] border border-gray-300 rounded-md shadow-sm outline-none focus:ring-1 focus:ring-green-500"
                  >
                    <option value="">Select Pre-defined Area</option>
                    {predefinedAreas.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                )}

                <div className="flex items-center mt-1">
                  <input
                    type="radio"
                    id="preDefinedArea"
                    name="areaType"
                    value="preDefinedArea"
                    checked={areaType === "preDefinedArea"}
                    onChange={() => handleAreaTypeChange("preDefinedArea")}
                    className="mr-1"
                  />
                  <label htmlFor="preDefinedArea" className="text-[13px]">
                    Pre-defined Area
                  </label>
                </div>
              </div>
            </td>
          </tr>
        )}

        {pickupPoint === "Local city use" && (
          <tr>
            <td className="py-1 pr-2 text-[13px] font-medium text-green-700 align-top">Drop Area</td>
            <td className="py-1">
              <textarea
                name="dropArea"
                value={formData.dropArea}
                onChange={handleInputChange}
                placeholder="Please enter drop area with land mark."
                rows={3}
                className="w-full px-2 py-1 text-[13px] border border-gray-300 rounded-md shadow-sm outline-none focus:ring-1 focus:ring-green-500"
              />
            </td>
          </tr>
        )}

        {pickupPoint === "Outstation" && (
          <tr>
            <td className="py-1 pr-2 text-[13px] font-medium text-green-700">Destination City</td>
            <td className="py-1">
              <select
                name="destinationCity"
                className="w-full h-8 px-2 text-[13px] border border-gray-300 rounded-md shadow-sm outline-none focus:ring-1 focus:ring-green-500"
                value={formData.destinationCity}
                onChange={handleInputChange}
              >
                <option value="">Select Destination City</option>
                {destinationCities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </td>
          </tr>
        )}

        {/* Vehicle Type */}
        <tr>
          <td className="py-1 pr-2 text-[13px] font-medium text-green-700">Car Type</td>
          <td className="py-1">
            <select
              name="carType"
              className="w-full h-8 px-2 text-[13px] border border-gray-300 rounded-md shadow-sm outline-none focus:ring-1 focus:ring-green-500 disabled:bg-gray-200"
              value={formData.carType}
              onChange={handleInputChange}
              disabled={loadingCars}
            >
              <option value="">-- Select Car Type --</option>
              {carTypes.map((car) => (
                <option key={car.vehicleTypeId} value={car.vehicleTypeId}>
                  {car.vehicleType}
                </option>
              ))}
            </select>
          </td>
        </tr>

        {/* ✅ ONLY that type vehicles (model - number) */}
        <tr>
          <td className="py-1 pr-2 text-[13px] font-medium text-green-700">Vehicle</td>
          <td className="py-1">
            <select
              className="w-full h-8 px-2 text-[13px] border border-gray-300 rounded-md shadow-sm outline-none focus:ring-1 focus:ring-green-500 disabled:bg-gray-200"
              value={selectedVehicleId}
              onChange={(e) => handleVehicleSelect(e.target.value)}
              disabled={!formData.carType || loadingVehicleItems}
            >
              <option value="">
                {loadingVehicleItems ? "Loading vehicles..." : "-- Select Vehicle Model - Vehicle Number --"}
              </option>

              {vehicleOptions.map((v) => (
                <option key={v.vehicleId} value={v.vehicleId}>
                  {v.vehicleModelName} - {v.vehicleNumber}
                </option>
              ))}
            </select>
          </td>
        </tr>
      </>
    );
  };

  return (
    <div className="min-h-screen bg-white p-2">
      <AlertContainer />

      <div>
        <div className="bg-[#48647c] text-white px-3 py-2 text-sm font-semibold flex items-center">
          <span className="mr-2" /> Order details
        </div>

        <div className="p-3 text-[13px]">
          <table className="w-full table-fixed">
            <tbody>
              <tr>
                <td className="w-[150px] py-1 pr-2 font-medium text-green-700">Order Number</td>
                <td className="py-1 relative">
                  <input
                    type="text"
                    name="bookingCode"
                    value={formData.bookingCode}
                    disabled
                    className="w-full h-8 px-2 text-[13px] border border-gray-300 rounded-md shadow-sm outline-none focus:ring-1 focus:ring-green-500 disabled:bg-gray-200"
                  />
                </td>
              </tr>

              <tr>
                <td className="w-[150px] py-1 pr-2 font-medium text-green-700">Pickup Date</td>
                <td className="py-1 relative">
                  <div className="relative">
                    <DatePicker
                      selected={formData.pickupDate}
                      onChange={(date: Date | null) => handleDateChange(date)}
                      showTimeSelect
                      dateFormat="dd/MM/yyyy h:mm aa"
                      placeholderText="Select Pickup Date & Time"
                      className="w-full h-8 px-2 text-[13px] border border-gray-300 rounded-md shadow-sm outline-none focus:ring-1 focus:ring-green-500"
                    />
                    <div className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none">
                      <FontAwesomeIcon icon={faCalendarAlt} />
                    </div>
                  </div>
                </td>
              </tr>

              <tr>
                <td className="py-1 pr-2 font-medium text-green-700">Pickup Point</td>
                <td className="py-1 relative">
                  <select
                    name="pickupPoint"
                    className="w-full h-8 px-2 text-[13px] border border-gray-300 rounded-md shadow-sm outline-none focus:ring-1 focus:ring-green-500"
                    value={pickupPoint}
                    onChange={handlePickupPointChange}
                  >
                    {pickupPointsList.map((point) => (
                      <option key={point} value={point}>
                        {point}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>

              {renderDynamicFields()}
            </tbody>
          </table>

          <div className="text-center mt-3">
            <button
              onClick={handleEditOrder}
              className="bg-green-600 text-white text-sm font-semibold px-6 py-1.5 rounded-md shadow-md hover:bg-green-700 transition-colors"
            >
              Edit Order
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditClosePendingOrder;
