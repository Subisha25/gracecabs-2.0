import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axiosInstance from '../../../../utils/axiosInstance';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarAlt } from '@fortawesome/free-solid-svg-icons';
import { showToast, AlertContainer } from '../../../../components/AlertBox';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css"; // Corrected line

// Interfaces
interface City {
  cityId: string;
  pickupCity: string;
}

interface VehicleType {
  vehicleTypeId: string;
  vehicleType: string;
}

// Full order details interface
interface FullOrderDetails {
  bookingId: string;
  bookingCode: string;
  bookingDate: string;
  pickupPoint: string;
  pickupCity: string;
  pickupArea: string;
  dropPoint: string;
  carType: string;
   vehicleTypeId: string;  
  pickupStation?: string;
  pickupAirport?: string;
  trainNumber?: string;
  flightNo?: string;
}

// Helper function to format date from ISO string to 'DD/MM/YYYY hh:mm AM/PM'
const formatFromISO = (isoString: string | null) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${day}/${month}/${year} ${hours}:${minutes} ${ampm}`;
};

const EditConfirmPendingList: React.FC = () => {
  const { bookingId } = useParams<{ bookingId: string }>();
  const navigate = useNavigate();

  const [pickupPoint, setPickupPoint] = useState<string>('Local city use');
  const [formData, setFormData] = useState({
    bookingCode: '',
    orderDate: '',
    pickupDate: null as Date | null,
    pickupCity: '',
    pickupArea: '',
    dropArea: '',
    destinationCity: '',
    carType: '',
    pickupStation: '',
    pickupAirport: '',
    trainNumber: '',
    onBehalfOf: '',  
      bookingFor: 'Self',        // ✅ add
  behalfOfPerson: '', 
  });

  const [areaType, setAreaType] = useState<'pickupArea' | 'preDefinedArea'>('pickupArea');
  const [cities, setCities] = useState<City[]>([]);
  const [loadingCities, setLoadingCities] = useState(true);
  const [carTypes, setCarTypes] = useState<VehicleType[]>([]);
  const [loadingCars, setLoadingCars] = useState(true);
  const [loadingOrder, setLoadingOrder] = useState(true);

  // Predefined lists
  const pickupPointsList = ["Local city use", "Outstation", "Airport", "Railway station"];
  const pickupStations = ["Central Station", "Egmore", "Tambaram"];
  const airports = ["Chennai Airport", "Bangalore Airport", "Mumbai Airport"];
  const destinationCities = ["Coimbatore", "Madurai", "Trichy", "Salem"];
  const predefinedAreas = ["Anna Nagar", "T Nagar", "Adyar", "Velachery"];

  // Fetch the list of pickup cities
  useEffect(() => {
    const fetchPickupCities = async () => {
      setLoadingCities(true);
      try {
        const res = await axiosInstance.get<{ data: City[] }>("/city/listCity?status=0");
        if (Array.isArray(res.data.data)) {
          setCities(res.data.data);
        } else {
          setCities([]);
        }
      } catch (error) {
        console.error("Error fetching pickup cities:", error);
        setCities([]);
      } finally {
        setLoadingCities(false);
      }
    };
    fetchPickupCities();
  }, []);

  // Fetch the list of vehicle types (car types)
  useEffect(() => {
    const fetchCarTypes = async () => {
      setLoadingCars(true);
      try {
        const res = await axiosInstance.get<{ data: VehicleType[] }>("/vehicleType/getAllVehicleType");
        if (Array.isArray(res.data.data)) {
          setCarTypes(res.data.data);
        } else {
          setCarTypes([]);
        }
      } catch (error) {
        console.error("Error fetching vehicle types:", error);
        setCarTypes([]);
      } finally {
        setLoadingCars(false);
      }
    };
    fetchCarTypes();
  }, []);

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

        const pickupCityObj = cities.find(city => city.pickupCity === data.pickupCity);
        // const carTypeObj = carTypes.find(car => car.vehicleType === data.carType);
        // const carTypeObj = carTypes.find(car => car.vehicleTypeId === data.vehicleTypeId);
        const carTypeObj = carTypes.find(
  (car) => car.vehicleTypeId === data.vehicleTypeId
);
const carTypeId =
  data.vehicleTypeId ||
  carTypes.find(c => c.vehicleType === data.carType)?.vehicleTypeId ||
  '';
        
        setFormData({
          bookingCode: data.bookingCode || '',
          orderDate: formatFromISO(data.bookingDate) || '',
          pickupDate: data.bookingDate ? new Date(data.bookingDate) : null,
          pickupCity: pickupCityObj?.cityId || '',
          pickupArea: data.pickupArea || '',
          dropArea: data.dropPoint || '',
          destinationCity: data.dropPoint || '',
          // carType: carTypeObj?.vehicleTypeId || '',
            // carType: carTypeObj?.vehicleTypeId || '',
             carType: carTypeId,
             
          pickupStation: data.pickupStation || '',
          pickupAirport: data.pickupAirport || '',
          trainNumber: data.trainNumber || data.flightNo || '',
     // 🔑 MAIN FIX HERE 👇
  onBehalfOf: (data as any).behalfOfName || '',

  bookingFor: (data as any).behalfOfName ? "On behalf of" : "Self",
  behalfOfPerson: (data as any).behalfOfName || '',
        });
        setPickupPoint(data.pickupPoint);
        
        // Determine the areaType based on the fetched data
        if (predefinedAreas.includes(data.pickupArea)) {
            setAreaType('preDefinedArea');
        } else {
            setAreaType('pickupArea');
        }

      } catch (error) {
        console.error('Error fetching order details:', error);
        showToast('Failed to fetch order details. Please try again.', 'error');
      } finally {
        setLoadingOrder(false);
      }
    };
    
    if (!loadingCities && !loadingCars) {
      fetchOrderDetails();
    }
  }, [bookingId, cities, carTypes, loadingCities, loadingCars]);

  // Handle changes for input fields and selects
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prevData => ({ ...prevData, [name]: value }));
  };

  const handleDateChange = (date: Date | null) => {
    setFormData(prevData => ({ ...prevData, pickupDate: date }));
  };

  const handlePickupPointChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setPickupPoint(value);
    setFormData({
      ...formData,
      pickupArea: '',
      dropArea: '',
      destinationCity: '',
      pickupStation: '',
      pickupAirport: '',
      trainNumber: '',
    });
    setAreaType('pickupArea');
  };

  const handleAreaTypeChange = (type: 'pickupArea' | 'preDefinedArea') => {
    setAreaType(type);
    setFormData(prevData => ({ ...prevData, pickupArea: '' }));
  };

  const handleEditOrder = async () => {
    if (!bookingId) {
      showToast("Booking ID not found.", "error");
      navigate('/confirmpending');
      return;
    }
    
    try {
      const pickupCityName = cities.find(city => city.cityId === formData.pickupCity)?.pickupCity;
       const selectedVehicleTypeId = formData.carType || null;
           const selectedCarTypeName =
      carTypes.find(c => c.vehicleTypeId === selectedVehicleTypeId)?.vehicleType || null;
      const carTypeName = carTypes.find(car => car.vehicleTypeId === formData.carType)?.vehicleType;

      const payload = {
        bookingCode: formData.bookingCode,
        bookingDate: formData.pickupDate?.toISOString(),
        pickupCity: pickupCityName,
        // carType: carTypeName,
          // 🔑 send the ID the API needs
      vehicleTypeId: selectedVehicleTypeId,

      // (optional) also send the label if your API stores the readable name
      carType: selectedCarTypeName,
        pickupPoint: pickupPoint,
        pickupArea: formData.pickupArea,
        dropPoint: formData.dropArea || formData.destinationCity,
        pickupStation: formData.pickupStation,
        pickupAirport: formData.pickupAirport,
        trainNo: pickupPoint === "Railway station" ? formData.trainNumber : null,
        flightNo: pickupPoint === "Airport" ? formData.trainNumber : null,
        // 🔥 FIX HERE
  behalfOfName:
    formData.bookingFor === "On behalf of"
      ? formData.onBehalfOf
      : null,

      };

      const response = await axiosInstance.put(`/order/editBooking/${bookingId}`, payload);
      const result = response.data;
      showToast(result.message);
    } catch (error) {
      console.error('Error updating booking:', error);
      const errorMessage = (error as any).response?.data?.message || 'An error occurred while updating the booking.';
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
              {cities.map(city => (
                <option key={city.cityId} value={city.cityId}>{city.pickupCity}</option>
              ))}
            </select>
          </td>
        </tr>
      <tr>
  <td className="w-[150px] py-1 pr-2 font-medium text-green-700 align-top">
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


        <AlertContainer />

        {/* Dynamic fields based on Pickup Point */}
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
                  {airports.map(airport => (
                    <option key={airport} value={airport}>{airport}</option>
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
                  {pickupStations.map(station => (
                    <option key={station} value={station}>{station}</option>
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

        {(pickupPoint === 'Local city use' || pickupPoint === 'Outstation') && (
          <>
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
                      checked={areaType === 'pickupArea'}
                      onChange={() => handleAreaTypeChange('pickupArea')}
                      className="mr-1"
                    />
                    <label htmlFor="pickupArea" className="text-[13px]">Pick Up Area</label>
                  </div>
                  {areaType === 'pickupArea' ? (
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
                      {predefinedAreas.map(area => (
                        <option key={area} value={area}>{area}</option>
                      ))}
                    </select>
                  )}
                  <div className="flex items-center mt-1">
                    <input
                      type="radio"
                      id="preDefinedArea"
                      name="areaType"
                      value="preDefinedArea"
                      checked={areaType === 'preDefinedArea'}
                      onChange={() => handleAreaTypeChange('preDefinedArea')}
                      className="mr-1"
                    />
                    <label htmlFor="preDefinedArea" className="text-[13px]">Pre-defined Area</label>
                  </div>
                </div>
              </td>
            </tr>
          </>
        )}

        {pickupPoint === 'Local city use' && (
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

        {pickupPoint === 'Outstation' && (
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
                {destinationCities.map(city => (
                  <option key={city} value={city}>{city}</option>
                ))}
              </select>
            </td>
          </tr>
        )}

        <tr>
          <td className="py-1 pr-2 text-[13px] font-medium text-green-700">Car Type</td>
          <td className="py-1">
            {/* <select
              name="carType"
              className="w-full h-8 px-2 text-[13px] border border-gray-300 rounded-md shadow-sm outline-none focus:ring-1 focus:ring-green-500 disabled:bg-gray-200"
              value={formData.carType}
              onChange={handleInputChange}
              disabled={loadingCars}
            >
              <option value="">Select Car Type</option>
              {carTypes.map(car => (
                <option key={car.vehicleTypeId} value={car.vehicleTypeId}>{car.vehicleType}</option>
              ))}
            </select> */}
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
      </>
    );
  };

  return (
    <div className="min-h-screen bg-white p-2">
      <div className="">
        <div className="bg-[#48647c] text-white px-3 py-2 text-sm font-semibold flex items-center">
          <span className="mr-2"></span> Order details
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
                    {pickupPointsList.map(point => (
                      <option key={point} value={point}>{point}</option>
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

export default EditConfirmPendingList;

