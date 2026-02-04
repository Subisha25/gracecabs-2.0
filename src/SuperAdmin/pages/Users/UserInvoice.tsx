import React, { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import axiosInstance from "../../../utils/axiosInstance";
import { showToast } from "../../../components/AlertBox";
import config from "../../../config/config";
import TravelHeader from "./header";
import Footer from "./Footer";

interface BookingResponse {
  success: boolean;
  message?: string;
  data?: {
    bookingId: string;
    [key: string]: any;
  };
}

interface BookingForm {
  pickupDate: string;
  bookingFor: string;
  behalfOfPerson: string;
  pickupPoint: string;
  pickupCity: string;
  pickupStation: string;
  pickupAirport: string;
  trainNumber: string;
  areaType?: string;
  area: string;
  dropArea: string;
  carType: string;
}

interface CompanyUser {
  userId: string;
  username: string;
}

interface CompanyUsersResponse {
  data: CompanyUser[];
  message?: string;
  status?: string;
}

interface VehiclesResponse {
  message: string;
  count: number;
  vehicles: VehicleDetails[];
}

interface VehicleDetails {
  vehicleId: string;
  vehicleName: string;
  localPerHour: number;
  localPerKm: number;
  OutstationPerKm: number;
  OSDriverBata: number;
  vehicleImg: string[];
}

interface City {
  cityId: string;
  pickupCity: string;
}

interface VehicleType {
  vehicleTypeId: string;
  vehicleType: string;
}

interface PackageData {
  packageId: string;
  packageName: string;
  amount: number;
}

interface PackageDataResponse {
  data: PackageData[];
  message?: string;
  status?: string;
}

type LocalCityPkgRow = {
  packageId: string;
  title: string;
  hours: number;
  km: number;
  amount: number;
};

interface PackageDetailsResponse {
  success: boolean;
  vehicleType: {
    vehicleTypeId: string;
    vehicleType: string;
  };
  packages: Array<{
    packageDataId: string;
    packageType: string;
    companyId: string;
    vehicleType: string;
    outstation?: {
      perKm: number;
      driverBattaPerDay: number;
      minimumKmPerDay: number;
    };
    localCity?: {
      packageDefinitions: Record<string, { hours: number; km: number }>;
      packages: LocalCityPkgRow[];
      extraKm: number;
      extraHour: number;
    };
  }>;
  tax: Array<{ taxId: string; taxName: string; taxPercent: number }> | null;
}

interface VehicleSchedule {
  vehicleTypeId: string;
  vehicleType: string;
  priorMinutes: number;
}

const UserInvoice: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id: userId } = useParams<{ id: string }>();
  const queryParams = new URLSearchParams(location.search);
  const companyId = queryParams.get("companyId");

  const isCopyMode = location.state?.copyFromBooking;
  const copiedBookingData = location.state?.bookingData;

  const [packageDetails, setPackageDetails] = useState<PackageDetailsResponse | null>(null);
  const [loadingPackageDetails, setLoadingPackageDetails] = useState(false);
  const [vehicleSchedules, setVehicleSchedules] = useState<VehicleSchedule[]>([]);
  const [loadingSchedule, setLoadingSchedule] = useState(false);

  const [formData, setFormData] = useState<BookingForm>({
    pickupDate: "",
    bookingFor: "Self",
    behalfOfPerson: "",
    pickupPoint: "",
    pickupCity: "",
    pickupStation: "",
    pickupAirport: "",
    trainNumber: "",
    areaType: "pickupArea",
    area: "",
    dropArea: "",
    carType: "",
  });

  const [pickupDate, setPickupDate] = useState<Date | null>(null);
  const [isScheduleOpen, setIsScheduleOpen] = useState(true);
  const [isFormComplete, setIsFormComplete] = useState(false);
  const [behalfOfUsers, setBehalfOfUsers] = useState<CompanyUser[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [pickupCities, setPickupCities] = useState<City[]>([]);
  const [loadingCities, setLoadingCities] = useState(false);
  const [carTypes, setCarTypes] = useState<VehicleType[]>([]);
  const [loadingCars, setLoadingCars] = useState(false);
  const [vehicles, setVehicles] = useState<VehicleDetails[]>([]);
  const [loadingVehicles, setLoadingVehicles] = useState(false);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [packages, setPackages] = useState<PackageData[]>([]);
  const [loadingPackages, setLoadingPackages] = useState(false);
  const [isBooking, setIsBooking] = useState(false);

  const pickupPoints = ["Local city use", "Outstation"];





  const fetchVehicleSchedule = async () => {
    setLoadingSchedule(true);
    try {
      const res = await axiosInstance.get<{ data: any[] }>(
        "/vehicleType/getAllVehicleType"
      );

      if (Array.isArray(res.data.data)) {
        const mapped = res.data.data.map((item) => ({
          vehicleTypeId: item.vehicleTypeId,
          vehicleType: item.vehicleType,
          priorMinutes: item.priorMinutes ?? 0,
        }));

        setVehicleSchedules(mapped);
      } else {
        setVehicleSchedules([]);
      }
    } catch (err) {
      console.error("Error fetching booking schedule", err);
      setVehicleSchedules([]);
    } finally {
      setLoadingSchedule(false);
    }
  };

  useEffect(() => {
    fetchVehicleSchedule();
  }, []);

  const prefillFormWithBookingData = () => {
    if (isCopyMode && copiedBookingData?.booking) {
      const booking = copiedBookingData.booking;
      
      let bookingDateTime = null;
      if (booking.bookingDate) {
        bookingDateTime = new Date(booking.bookingDate);
        setPickupDate(bookingDateTime);
      }

      let bookingForValue = "Self";
      let behalfOfPersonValue = "";
      
      if (booking.userId !== userId) {
        bookingForValue = "On behalf of";
        behalfOfPersonValue = booking.userId;
      }

      let areaTypeValue = "pickupArea";
      if (booking.pickupPoint === "Outstation" && booking.predefinedArea) {
        areaTypeValue = "predefinedArea";
      }

      let trainNumberValue = "";
      if (booking.flightNo) {
        trainNumberValue = booking.flightNo;
      } else if (booking.trainNo) {
        trainNumberValue = booking.trainNo;
      }

      const newFormData = {
        pickupDate: bookingDateTime ? bookingDateTime.toISOString() : "",
        bookingFor: bookingForValue,
        behalfOfPerson: behalfOfPersonValue,
        pickupPoint: booking.pickupPoint || "",
        pickupCity: booking.pickupCity || "",
        pickupStation: booking.pickupStation || "",
        pickupAirport: booking.pickupAirport || "",
        trainNumber: trainNumberValue,
        areaType: areaTypeValue,
        area: booking.predefinedArea || booking.pickupArea || "",
        dropArea: booking.dropPoint || "",
        carType: booking.preferredType || copiedBookingData.vehicleType?.vehicleType || "",
      };

      setFormData(newFormData);

      if (booking.vehicleId) {
        setSelectedVehicleId(booking.vehicleId);
      }

      validateForm(newFormData);

      showToast("Booking data copied successfully! You can modify the details as needed.", "success");
    }
  };

  useEffect(() => {
    if (isCopyMode && copiedBookingData && carTypes.length > 0 && pickupCities.length > 0) {
      prefillFormWithBookingData();
    }
  }, [isCopyMode, copiedBookingData, carTypes, pickupCities]);

  useEffect(() => {
    if (formData.carType) {
      const selectedCarType = carTypes.find(
        (car) => car.vehicleType === formData.carType
      );
      if (selectedCarType) {
        fetchVehiclesByCarType(selectedCarType.vehicleTypeId);
      }
    }
  }, [formData.carType, carTypes]);

  useEffect(() => {
    if (formData.pickupPoint && companyId) {
      let type = "";
      if (formData.pickupPoint === "Local city use" || formData.pickupPoint === "Airport" || formData.pickupPoint === "Railway station") {
        type = "Airport, Railway Station and Local City Use";
      } else if (formData.pickupPoint === "Outstation") {
        type = "Out Station";
      }

      if (type) {
        fetchPackages(type);
      }
    }
  }, [formData.pickupPoint, companyId]);

  const fetchVehiclesByCarType = async (vehicleTypeId: string) => {
    setLoadingVehicles(true);
    try {
      const res = await axiosInstance.get<VehiclesResponse>(
        `/vehicle/${vehicleTypeId}/getVehiclesByVehicleTypeForWeb`
      );

      if (res.data && Array.isArray(res.data.vehicles)) {
        const normalizedVehicles = res.data.vehicles.map((v) => {
          let images: string[] = [];

          if (Array.isArray(v.vehicleImg)) {
            images = v.vehicleImg;
          } else if (typeof v.vehicleImg === "string") {
            try {
              const parsed = JSON.parse(v.vehicleImg);
              images = Array.isArray(parsed) ? parsed : [v.vehicleImg];
            } catch {
              images = [v.vehicleImg];
            }
          }

          return { ...v, vehicleImg: images };
        });

        setVehicles(normalizedVehicles);
        
        if (formData.pickupPoint && companyId) {
          await fetchPackageDetails(vehicleTypeId, formData.pickupPoint, companyId);
        }
      } else {
        setVehicles([]);
      }
    } catch (err) {
      console.error("Error fetching vehicles by type:", err);
      setVehicles([]);
    } finally {
      setLoadingVehicles(false);
    }
  };

  const fetchPackageDetails = async (vehicleTypeId: string, pickupPoint: string, companyId: string) => {
    setLoadingPackageDetails(true);
    try {
      let mappedPickupPoint = pickupPoint;
      if (pickupPoint === "Local city use") {
        mappedPickupPoint = "local";
      } else if (pickupPoint === "Outstation") {
        mappedPickupPoint = "outstation";
      }

      const res = await axiosInstance.get<PackageDetailsResponse>(
        `/vehicle/getPackagesByVehicleType`,
        {
          params: {
            vehicleTypeId,
            pickupPoint: mappedPickupPoint,
            companyId
          }
        }
      );

      setPackageDetails(res.data);
    } catch (err) {
      console.error("Error fetching package details:", err);
      setPackageDetails(null);
    } finally {
      setLoadingPackageDetails(false);
    }
  };

  useEffect(() => {
    if (formData.carType) {
      const selectedCarType = carTypes.find(
        (car) => car.vehicleType === formData.carType
      );
      if (selectedCarType && formData.pickupPoint && companyId) {
        fetchVehiclesByCarType(selectedCarType.vehicleTypeId);
      }
    }
  }, [formData.carType, formData.pickupPoint, carTypes, companyId]);

  useEffect(() => {
    const fetchPickupCities = async () => {
      setLoadingCities(true);
      try {
        const res = await axiosInstance.get<{ data: City[] }>(
          "/city/listCity?status=0"
        );
        if (Array.isArray(res.data.data)) {
          setPickupCities(res.data.data);
        } else {
          setPickupCities([]);
        }
      } catch (err) {
        console.error("Error fetching pickup cities:", err);
        setPickupCities([]);
      } finally {
        setLoadingCities(false);
      }
    };
    fetchPickupCities();
  }, []);

  useEffect(() => {
    const fetchCarTypes = async () => {
      setLoadingCars(true);
      try {
        const res = await axiosInstance.get<{ data: VehicleType[] }>(
          "/vehicleType/getAllVehicleType"
        );
        if (Array.isArray(res.data.data)) {
          setCarTypes(res.data.data);
        } else {
          setCarTypes([]);
        }
      } catch (err) {
        console.error("Error fetching vehicle types:", err);
        setCarTypes([]);
      } finally {
        setLoadingCars(false);
      }
    };
    fetchCarTypes();
  }, []);

  useEffect(() => {
    if (!companyId) return;
    const fetchCompanyUsers = async () => {
      try {
        const res = await axiosInstance.get<CompanyUsersResponse>(
          `/user/getAllUserByCompany/${companyId}`
        );

        setBehalfOfUsers(res.data.data || []);
      } catch (err) {
        console.error("Error fetching company users:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchCompanyUsers();
  }, [companyId]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;
    let updatedForm = { ...formData, [name]: value };

    if (name === "carType") {
      const selectedCarType = carTypes.find(
        (car) => car.vehicleType === value
      );
      if (selectedCarType) {
        fetchVehiclesByCarType(selectedCarType.vehicleTypeId);
      } else {
        setVehicles([]);
      }
    }
    if (name === "pickupPoint") {
      let type = "";
      if (value === "Local city use" || value === "Airport" || value === "Railway station") {
        type = "Local City Use";
      } else if (value === "Outstation") {
        type = "Out Station";
      }

      if (type) {
        fetchPackages(type);
      }
      updatedForm = {
        ...updatedForm,
        area: "",
        dropArea: "",
        pickupAirport: "",
        pickupStation: "",
        trainNumber: "",
      };
    }

    setFormData(updatedForm);
    validateForm(updatedForm);
  };

  const fetchPackages = async (type: string) => {
    setLoadingPackages(true);
    try {
      const res = await axiosInstance.get<PackageDataResponse>(
        "/packageData/getAllPackageData",
        { params: { companyId: companyId, packageType: type } }
      );
      if (Array.isArray(res.data.data)) {
        setPackages(res.data.data);
      } else {
        setPackages([]);
      }
    } catch (err) {
      console.error("Error fetching packages:", err);
      setPackages([]);
    } finally {
      setLoadingPackages(false);
    }
  };

  const validateForm = (data: BookingForm) => {
    let requiredFields: string[] = ["pickupPoint", "pickupCity", "carType"];

    if (data.pickupPoint === "Airport") {
      requiredFields.push("pickupAirport", "trainNumber");
    } else if (data.pickupPoint === "Railway station") {
      requiredFields.push("pickupStation", "trainNumber");
    } else if (
      data.pickupPoint === "Local city use" ||
      data.pickupPoint === "Outstation"
    ) {
      requiredFields.push("area");
    }

    const allFilled = requiredFields.every(
      (field) => (data[field as keyof BookingForm] || "").trim() !== ""
    );

    setIsFormComplete(!!pickupDate && allFilled);
  };

  const handleBooking = async () => {
    try {
      if (isBooking) return;
      setIsBooking(true);
   // ✅ HERE (paste this createdBy block)
    const backupKey = "auth_backup_user_context";
    const backupStr = localStorage.getItem(backupKey);

    // default: current localStorage userId
    let createdBy = localStorage.getItem("userId") || "";

    try {
      if (backupStr) {
        const backup = JSON.parse(backupStr);
        createdBy = backup?.userId || createdBy; // original login userId
      }
    } catch {}

    // ✅ now use createdBy in payload
    if (!pickupDate) {
      showToast("Please select a pickup date and time.", "error");
      setIsBooking(false);
      return;
    }

      if (!pickupDate) {
        showToast("Please select a pickup date and time.", "error");
        return;
      }
      
      const istOffsetMinutes = 330;
      const istOffsetHours = Math.floor(istOffsetMinutes / 60);
      const istOffsetRemainingMinutes = istOffsetMinutes % 60;
      const sign = istOffsetHours >= 0 ? "+" : "-";
      const formattedOffset = `${sign}${Math.abs(istOffsetHours)
        .toString()
        .padStart(2, "0")}:${istOffsetRemainingMinutes
          .toString()
          .padStart(2, "0")}`;

      const dateInIST = new Date(
        pickupDate.getFullYear(),
        pickupDate.getMonth(),
        pickupDate.getDate(),
        pickupDate.getHours(),
        pickupDate.getMinutes(),
        pickupDate.getSeconds()
      );

      const year = dateInIST.getFullYear();
      const month = (dateInIST.getMonth() + 1).toString().padStart(2, "0");
      const day = dateInIST.getDate().toString().padStart(2, "0");
      const hours = dateInIST.getHours().toString().padStart(2, "0");
      const minutes = dateInIST.getMinutes().toString().padStart(2, "0");
      const seconds = dateInIST.getSeconds().toString().padStart(2, "0");

      const bookingDateWithTime = `${year}-${month}-${day}T${hours}:${minutes}:${seconds}${formattedOffset}`;

       const bookingForUserId = userId; // booking always belongs to main user

const behalfOfName =
  formData.bookingFor === "On behalf of"
    ? formData.behalfOfPerson
    : null;
      const selectedCar = carTypes.find(
        (car) => car.vehicleType === formData.carType
      );
      const vehicleTypeId = selectedCar ? selectedCar.vehicleTypeId : null;

      if (!vehicleTypeId) {
        showToast("Please select a valid car type.", "error");
        return;
      }

      let pickupArea = "";
      let predefinedArea = "";
      let pickupAirport = "";
      let pickupStation = "";

      if (formData.pickupPoint === "Outstation" || formData.pickupPoint === "Local city use") {
        pickupArea = formData.area;
      } else if (formData.pickupPoint === "Airport") {
        pickupAirport = formData.pickupAirport;
      } else if (formData.pickupPoint === "Railway station") {
        pickupStation = formData.pickupStation;
      }
      
      const payload = {
        bookingDate: bookingDateWithTime,
        pickupPoint: formData.pickupPoint,
        pickupCity: formData.pickupCity,
        pickupArea,
        predefinedArea,
  dropPoint: formData.dropArea?.trim() || null, // ✅ important
        pickupLongitude: "",
        pickupLatitude: "",
        dropLatitude: "",
        dropLongitude: "",
        travellersCount: 1,
        femaleCount: 0,
        maleCount: 1,
        pickupAirport: formData.pickupPoint === "Airport" ? formData.pickupAirport : null,
        pickupStation: formData.pickupPoint === "Railway station" ? formData.pickupStation : null,
        flightNo: formData.pickupPoint === "Airport" ? formData.trainNumber : null,
        trainNo: formData.pickupPoint === "Railway station" ? formData.trainNumber : null,
        remarks: "",
        purpose: "",
        confirmStatus: "Pending",
        bookingStatus: "Pending",
        preferredType: formData.carType,
        roundTrip: "No",
        notes: "",
        userId: bookingForUserId,
         bookingCreatedBy: createdBy,
          behalfOfName,
        vehicleId: selectedVehicleId || null,
        vehicleTypeId,
      };

      const res = await axiosInstance.post<BookingResponse>(
        `emp/createBookingForWeb`,
        payload
      );

     if (res.data.success) {
  const successMessage = isCopyMode
    ? "New booking created successfully from copied data!"
    : "Booking created successfully!";
  showToast(successMessage, "success");

  // ✅ ROLE CHECK + REDIRECT (superadmin only)
  const backupKey = "auth_backup_user_context";
  const backupStr = localStorage.getItem(backupKey);

  // default role from current session
  let role = (localStorage.getItem("role") || localStorage.getItem("userRole") || "").toLowerCase();

  // if backup exists, take original login role (impersonation case)
  try {
    if (backupStr) {
      const backup = JSON.parse(backupStr);
      role = String(backup?.role || backup?.userRole || role).toLowerCase();
    }
  } catch {}

  if (role === "superadmin") {
    setIsBooking(false);
    navigate("/orders/confirmpending", { replace: true });
    return; // ✅ stop reset (because page is changing)
  }

  // ✅ normal flow (non-superadmin)
  setIsBooking(false);

  setFormData({
    pickupDate: "",
    bookingFor: "Self",
    behalfOfPerson: "",
    pickupPoint: "",
    pickupCity: "",
    pickupStation: "",
    pickupAirport: "",
    trainNumber: "",
    areaType: "pickupArea",
    area: "",
    dropArea: "",
    carType: "",
  });
  setPickupDate(null);
  setSelectedVehicleId("");
  setVehicles([]);
  setPackages([]);
  setIsFormComplete(false);
} else {
        showToast(res.data.message || "Booking failed.", "error");
        setIsBooking(false);
      }
    } catch (error) {
      console.error("Booking error:", error);
      showToast("Something went wrong while creating the booking.", "error");
      setIsBooking(false);
    }
  };

  const BASE_URL = config.baseurl.apibaseurl;

  return (
    <>
      <TravelHeader />
      <div className="bg-gray-100 min-h-screen flex flex-col items-center">
        {isCopyMode && (
          <div className="w-full max-w-6xl mt-4 p-3 bg-blue-100 border border-blue-300 rounded">
            <p className="text-blue-800">
              📋 <strong>Copy Mode:</strong> Booking data has been pre-filled from the selected order. 
              You can modify any details and create a new booking.
            </p>
          </div>
        )}

        <div className="max-w-6xl w-full p-4 grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6  items-start">
          {/* Booking Details */}
        <div className="bg-white border border-[#275981] rounded shadow-sm self-start h-fit">
            <div className="bg-[#275981] text-white px-4 py-2 font-semibold">
              {isCopyMode ? "Copy Booking Details" : "Booking Details"}
            </div>
            <div className="p-4 space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Pickup Date</label>
                <DatePicker
                  selected={pickupDate}
                  onChange={(date) => {
                    setPickupDate(date);
                    setFormData({ ...formData, pickupDate: date ? date.toISOString() : "" });
                    validateForm({ ...formData, pickupDate: date ? date.toISOString() : "" });
                  }}
                  showTimeSelect
                  timeFormat="hh:mm aa"
                  timeIntervals={15}
                  dateFormat="dd/MM/yyyy h:mm aa"
                  timeCaption="Time"
                  className="border rounded w-full px-2 py-1"
                  placeholderText="Select Date & Time"
                />
              </div>

              <div>
                <label className="block text-sm font-medium">Booking For</label>
                <div className="flex gap-4 mt-1">
                  <label>
                    <input
                      type="radio"
                      name="bookingFor"
                      value="Self"
                      checked={formData.bookingFor === "Self"}
                      onChange={handleChange}
                    />{" "}
                    Self
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="bookingFor"
                      value="On behalf of"
                      checked={formData.bookingFor === "On behalf of"}
                      onChange={handleChange}
                    />{" "}
                    On behalf of
                  </label>
                </div>

              {formData.bookingFor === "On behalf of" && (
  <div className="mt-2">
    <label className="block text-sm font-medium">
      Booking On Behalf Of
    </label>
    <input
      type="text"
      name="behalfOfPerson"
      className="border rounded w-full px-2 py-1"
      placeholder="Enter person name"
      value={formData.behalfOfPerson}
      onChange={handleChange}
    />
  </div>
)}
              </div>

              <div>
                <label className="block text-sm font-medium">Travel Package</label>
                <select
                  name="pickupPoint"
                  className="border rounded w-full px-2 py-1"
                  value={formData.pickupPoint}
                  onChange={handleChange}
                >
                  <option value="">Select Pickup Point</option>
                  {pickupPoints.map((point) => (
                    <option key={point} value={point}>
                      {point}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium">Pickup City</label>
                <select
                  name="pickupCity"
                  className="border rounded w-full px-2 py-1"
                  value={formData.pickupCity}
                  onChange={handleChange}
                >
                  <option value="">Select City</option>
                  {loadingCities ? (
                    <option disabled>Loading...</option>
                  ) : pickupCities.length > 0 ? (
                    pickupCities.map((city) => (
                      <option key={city.cityId} value={city.pickupCity}>
                        {city.pickupCity}
                      </option>
                    ))
                  ) : (
                    <option disabled>No cities found</option>
                  )}
                </select>
              </div>

              {formData.pickupPoint === "Local city use" && (
                <>
                  <div>
                    <label className="block text-sm font-medium">Pickup Point</label>
                    <textarea
                      name="area"
                      className="border rounded w-full px-2 py-1"
                      value={formData.area}
                      onChange={handleChange}
                      placeholder="Enter pickup area with landmark"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium">Drop Point</label>
                    <textarea
                      name="dropArea"
                      className="border rounded w-full px-2 py-1"
                      value={formData.dropArea}
                      onChange={handleChange}
                      placeholder="Enter drop area with landmark"
                    />
                  </div>
                </>
              )}

              {formData.pickupPoint === "Outstation" && (
                <>
                  <div>
                    <label className="block text-sm font-medium">Area</label>
                    <textarea
                      name="area"
                      className="border rounded w-full px-2 py-1 mt-2"
                      placeholder="Please enter pick up area with landmark"
                      value={formData.area}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="mt-3">
                    <label className="block text-sm font-medium">
                      Destination City
                    </label>
                    <select
                      name="dropArea"
                      className="border rounded w-full px-2 py-1"
                      value={formData.dropArea}
                      onChange={handleChange}
                    >
                      <option value="">Select Destination City</option>
                      {loadingCities ? (
                        <option disabled>Loading...</option>
                      ) : pickupCities.length > 0 ? (
                        pickupCities.map((city) => (
                          <option key={city.cityId} value={city.pickupCity}>
                            {city.pickupCity}
                          </option>
                        ))
                      ) : (
                        <option disabled>No cities found</option>
                      )}
                    </select>
                  </div>
                </>
              )}
              
              {(formData.pickupPoint === "Airport") && (
                <>
                  <div>
                    <label className="block text-sm font-medium">Airport</label>
                    <input
                      type="text"
                      name="pickupAirport"
                      className="border rounded w-full px-2 py-1"
                      value={formData.pickupAirport}
                      onChange={handleChange}
                      placeholder="Enter Airport Name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium">Flight Number</label>
                    <input
                      type="text"
                      name="trainNumber"
                      className="border rounded w-full px-2 py-1"
                      value={formData.trainNumber}
                      onChange={handleChange}
                      placeholder="Enter Flight Number"
                    />
                  </div>
                </>
              )}

              {(formData.pickupPoint === "Railway station") && (
                <>
                  <div>
                    <label className="block text-sm font-medium">Railway Station</label>
                    <input
                      type="text"
                      name="pickupStation"
                      className="border rounded w-full px-2 py-1"
                      value={formData.pickupStation}
                      onChange={handleChange}
                      placeholder="Enter Railway Station Name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium">Train Number</label>
                    <input
                      type="text"
                      name="trainNumber"
                      className="border rounded w-full px-2 py-1"
                      value={formData.trainNumber}
                      onChange={handleChange}
                      placeholder="Enter Train Number"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-medium">Car Type</label>
                <select
                  name="carType"
                  className="border rounded w-full px-2 py-1"
                  value={formData.carType}
                  onChange={handleChange}
                >
                  <option value="">Select Car Type</option>
                  {loadingCars ? (
                    <option disabled>Loading...</option>
                  ) : carTypes.length > 0 ? (
                    carTypes.map((car) => (
                      <option key={car.vehicleTypeId} value={car.vehicleType}>
                        {car.vehicleType}
                      </option>
                    ))
                  ) : (
                    <option disabled>No cars found</option>
                  )}
                </select>
              </div>
            </div>
               {/* Submit Button */}
          <div className="p-4">
            <button
              className={`px-4 py-2 rounded text-white ${
                isFormComplete && !isBooking
                  ? "bg-green-500 hover:bg-green-600"
                  : "bg-[#275981] cursor-not-allowed"
              }`}
              onClick={handleBooking}
              disabled={!isFormComplete || isBooking}
            >
              {isBooking
                ? "Booking..."
                : isCopyMode
                ? "Create New Booking"
                : "Book a cab"}
            </button>
          </div>
          </div>

          <div className="flex flex-col gap-4">
            {/* Vehicle Details */}
            <div className="bg-white border border-[#275981] rounded shadow-sm">
              <div className="bg-[#275981] text-white px-4 py-2 font-semibold">
                Vehicle Details
              </div>
              <div className="p-4 space-y-4">
                {loadingVehicles ? (
                  <p>Loading vehicle details...</p>
                ) : vehicles.length > 0 ? (
                  <>
                    {vehicles.map((vehicle) => (
                      <div
                        key={vehicle.vehicleId}
                        className="flex items-center gap-4 border-b pb-4 last:border-b-0 cursor-pointer p-2 rounded"
                        onClick={() => setSelectedVehicleId(vehicle.vehicleId)}
                        style={{
                          border:
                            selectedVehicleId === vehicle.vehicleId
                              ? "2px solid #f97316"
                              : "1px solid #e5e7eb",
                        }}
                      >
                        <div className="flex flex-wrap gap-2 mt-2">
                          {vehicle.vehicleImg.length > 0 && (
                            <img
                              src={`${BASE_URL}/uploads/vehicleImg/${vehicle.vehicleImg[0]}`}
                              alt={vehicle.vehicleName}
                              className="rounded shadow w-[150px] h-[100px] object-cover"
                            />
                          )}
                        </div>

                        <div>
                          <span className="font-semibold block">
                            {vehicle.vehicleName}
                          </span>
                        </div>
                      </div>
                    ))}

                    {/* Package Details Section - Same as CreateInvoice */}
                    {loadingPackageDetails ? (
                      <div className="mt-4 p-3 bg-gray-50 rounded">
                        <p className="text-sm text-gray-600">Loading package details...</p>
                      </div>
                    ) : packageDetails?.packages?.length ? (
                      <div className="mt-4 border-t pt-4">
                        <h3 className="font-semibold text-md mb-3">Available Packages</h3>

                        {formData.pickupPoint === "Outstation" ? (
                          packageDetails.packages.map((p) => (
                            <div key={p.packageDataId} className="mb-3 p-3 bg-gray-50 rounded border">
                              <div className="text-sm font-semibold text-[#275981] mb-2">
                                {p.packageType}
                              </div>

                              <div className="flex flex-wrap gap-4">
                                <div className="text-sm text-blue-600 font-medium">
                                  Per KM: ₹{p.outstation?.perKm ?? 0}
                                </div>

                                <div className="text-sm text-purple-600 font-medium">
                                  Driver Batta / Day: ₹{p.outstation?.driverBattaPerDay ?? 0}
                                </div>

                                <div className="text-sm text-green-700 font-medium">
                                  Minimum KM / Day: {p.outstation?.minimumKmPerDay ?? 0} km
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          packageDetails.packages.map((p) => (
                            <div key={p.packageDataId} className="mb-4 p-3 bg-gray-50 rounded border">
                              <div className="text-sm font-semibold text-[#275981] mb-3">
                                {p.packageType}
                              </div>

                              <div className="space-y-2">
                                {p.localCity?.packages?.map((d) => (
                                  <div
                                    key={d.packageId}
                                    className="flex items-center justify-between bg-white border rounded px-3 py-2"
                                  >
                                    <div className="text-sm font-medium">
                                      {d.title} ({d.hours} hrs / {d.km} km)
                                    </div>
                                    <div className="text-sm font-bold text-green-700">₹{d.amount}</div>
                                  </div>
                                ))}

                                <div className="grid grid-cols-2 gap-2 pt-2">
                                  <div className="text-sm text-gray-700">
                                    Extra KM: ₹{p.localCity?.extraKm ?? 0}
                                  </div>
                                  <div className="text-sm text-gray-700">
                                    Extra Hour: ₹{p.localCity?.extraHour ?? 0}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    ) : null}
                  </>
                ) : (
                  <p>No vehicles found for this type.</p>
                )}
              </div>
            </div>

            {/* Booking Schedule */}
            <div className="bg-white border border-[#275981] rounded shadow-sm">
              <div
                className="bg-[#275981] text-white px-4 py-2 font-semibold flex justify-between items-center cursor-pointer"
                onClick={() => setIsScheduleOpen(!isScheduleOpen)}
              >
                Booking Schedule
                <span>{isScheduleOpen ? "▲" : "▼"}</span>
              </div>

              {isScheduleOpen && (
                <div className="p-0">
                  <div className="max-h-[260px] overflow-y-auto">
                    <table className="w-full text-sm border border-collapse">
                      <thead className="sticky top-0 bg-gray-200 z-10">
                        <tr>
                          <th className="border px-3 py-2 text-left">
                            Vehicle Type
                          </th>
                          <th className="border px-3 py-2 text-center">
                            Advance Booking Hours
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {loadingSchedule ? (
                          <tr>
                            <td colSpan={2} className="text-center py-4">
                              Loading schedule...
                            </td>
                          </tr>
                        ) : vehicleSchedules.length > 0 ? (
                          vehicleSchedules.map((item) => (
                            <tr key={item.vehicleTypeId} className="hover:bg-gray-50">
                              <td className="border px-3 py-2">
                                {item.vehicleType}
                              </td>
                              <td className="border px-3 py-2 text-center">
                                {item.priorMinutes}
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={2} className="text-center py-4 text-gray-500">
                              No schedule found
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>

       
        </div>
      </div>
      <Footer />
    </>
  );
};

export default UserInvoice;