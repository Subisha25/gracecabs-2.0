// import React, { useEffect, useState } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import axiosInstance from "../../../utils/axiosInstance";
// import { useAuth } from "../../../context/AuthContext";
// import { showToast, AlertContainer } from "../../../components/AlertBox";
// import { Link } from "react-router-dom";
// import SimpleHeader from "../../../components/Homepage/simpleheader";
// import Footer from "../../../components/Homepage/Footer";
// import UserLoginHeader from "./userloginheader";

// interface CompanyData {
//   companyId: string;
//   companyName: string;
//   companyLogo: string;
//   seoUrl: string;
// }

// const UserLogin: React.FC = () => {
//   const { seoUrl } = useParams<{ seoUrl: string }>();
//   const navigate = useNavigate();
//   const { login } = useAuth();

//   const [companyData, setCompanyData] = useState<CompanyData | null>(null);
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [submitting, setSubmitting] = useState(false);
//   const [errors, setErrors] = useState<{ email?: string; password?: string; server?: string }>({});

//   useEffect(() => {
//     const fetchCompany = async () => {
//       try {
//         const res = await axiosInstance.get(`/company/${seoUrl}`);
//         setCompanyData(res.data);
//       } catch (err) {
//         console.error("Error fetching company:", err);
//         showToast("Unable to load company details.", "error");
//       }
//     };
//     if (seoUrl) fetchCompany();
//   }, [seoUrl]);

//   const validate = () => {
//     const newErrors: { email?: string; password?: string } = {};
//     if (!email.trim()) newErrors.email = "Email is required";
//     else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = "Enter a valid email";
//     if (!password.trim()) newErrors.password = "Password is required";
//     setErrors(newErrors);
//     return Object.keys(newErrors).length === 0;
//   };

//   const onSubmit = async (e: React.FormEvent) => {
//   e.preventDefault();
//   if (!validate()) return;
//   setSubmitting(true);
//   setErrors({});

//   try {
//     const res = await axiosInstance.post(`/auth/companyLogin`, {
//       email,
//       password,
//       seoUrl,
//     });

//     const { success, User, accessToken } = res.data;

//     if (!success || !User || !accessToken) {
//       throw new Error("Invalid response from server");
//     }

//     // ✅ CRITICAL: Store COMPLETE user object matching Login.tsx format
//     const userObject = {
//       userId: User.userId,
//       username: User.username,
//       email: User.email,
//       role: User.role,
//       companyId: User.companyId,
//       token: accessToken  // ✅ Add token here
//     };
//     localStorage.setItem("user", JSON.stringify(userObject));

//     // ✅ Store individual items for compatibility
//     localStorage.setItem("accessToken", accessToken);
//     localStorage.setItem("token", accessToken); // ✅ Add this too
//     localStorage.setItem("role", User.role);
//     localStorage.setItem("userId", User.userId); // ✅ Add this
//     localStorage.setItem("username", User.username); // ✅ Add this
//     localStorage.setItem("companyId", User.companyId); // ✅ Add this

//     if (companyData) {
//       localStorage.setItem("companySeoUrl", companyData.seoUrl);
//       localStorage.setItem("companyName", companyData.companyName);
//     }

//     await login();

//     // ✅ Navigate based on role
//     if (User.role === "manager") {
//       navigate(`/managerusers/list/${User.userId}`, {
//         replace: true,
//         state: { user: User, company: companyData },
//       });
//     } else {
//       navigate(`/users/useraccount/${User.userId}`, {
//         replace: true,
//         state: { user: User, company: companyData },
//       });
//     }

//     showToast("Login successful!", "success");
//   } catch (error: any) {
//     const msg = error?.response?.data?.message || "Login failed";
//     setErrors((prev) => ({ ...prev, server: msg }));
//     showToast(msg, "error");
//   } finally {
//     setSubmitting(false);
//   }
// };


//   return (
//     <>
//       <div className="min-h-screen bg-gray-50 flex flex-col">
//         <AlertContainer />

//     {/* <SimpleHeader/> */}
// <UserLoginHeader/>
//         {/* Login Section */}
//         <div className="flex flex-1 items-center justify-center bg-gray-50">
//           <div className="bg-white shadow-md rounded-xl p-8 w-full max-w-md">
//             <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">
//               {(companyData?.companyName || "User") + " Login"}
//             </h2>

//             {errors.server && (
//               <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
//                 {errors.server}
//               </div>
//             )}

//             <form className="space-y-4" onSubmit={onSubmit}>
//               <div>
//                 <label className="block text-gray-600 mb-1">Email</label>
//                 <input
//                   type="email"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   placeholder="Enter your email"
//                   className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//                 {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
//               </div>

//               <div>
//                 <label className="block text-gray-600 mb-1">Password</label>
//                 <input
//                   type="password"
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   placeholder="Enter your password"
//                   className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//                 {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
//               </div>

//               <button
//                 type="submit"
//                 disabled={submitting}
//                 className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition disabled:opacity-60"
//               >
//                 {submitting ? "Logging in..." : "Login"}
//               </button>
//             </form>
//              <Link to={`/company/${seoUrl}/managerAddUser`} className="text-sm text-blue-600 hover:underline mt-4 block text-center"> Register</Link> 
//           </div>
//         </div>
//       </div>
//      <Footer/>
//     </>
//   );
// };

// export default UserLogin;



// import React, { useEffect, useState } from "react";
// import { useNavigate, useParams, Link } from "react-router-dom";
// import axiosInstance from "../../../utils/axiosInstance";
// import { useAuth } from "../../../context/AuthContext";
// import { showToast, AlertContainer } from "../../../components/AlertBox";
// import UserLoginHeader from "./userloginheader";
// import Footer from "../../../components/Homepage/Footer";
// import { Eye, EyeOff, Mail, Lock } from "lucide-react";

// interface CompanyData {
//   companyId: string;
//   companyName: string;
//   companyLogo: string;
//   seoUrl: string;
// }

// const UserLogin: React.FC = () => {
//   const { seoUrl } = useParams<{ seoUrl: string }>();
//   const navigate = useNavigate();
//   const { login } = useAuth();

//   const [companyData, setCompanyData] = useState<CompanyData | null>(null);
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [errors, setErrors] = useState<{ email?: string; password?: string; server?: string }>({});
//   const [submitting, setSubmitting] = useState(false);

//   /* ===== Forgot Password States ===== */
//   const [showForgetModal, setShowForgetModal] = useState(false);
//   const [step, setStep] = useState(1);
//   const [otp, setOtp] = useState("");
//   const [newPassword, setNewPassword] = useState("");
//   const [forgetError, setForgetError] = useState<string | null>(null);
//   const [successMsg, setSuccessMsg] = useState<string | null>(null);
//   const [showPassword, setShowPassword] = useState(false);

//   /* ===== Fetch Company ===== */
//   useEffect(() => {
//     const fetchCompany = async () => {
//       try {
//         const res = await axiosInstance.get(`/company/${seoUrl}`);
//         setCompanyData(res.data);
//       } catch {
//         showToast("Unable to load company details", "error");
//       }
//     };
//     if (seoUrl) fetchCompany();
//   }, [seoUrl]);

//   /* ===== Login ===== */
//   const validate = () => {
//     const err: any = {};
//     if (!email.trim()) err.email = "Email is required";
//     else if (!/\S+@\S+\.\S+/.test(email)) err.email = "Enter valid email";
//     if (!password.trim()) err.password = "Password is required";
//     setErrors(err);
//     return Object.keys(err).length === 0;
//   };

//   const onSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!validate()) return;
//     setSubmitting(true);

//     try {
//       const res = await axiosInstance.post(`/auth/companyLogin`, {
//         email,
//         password,
//         seoUrl,
//       });

//       const { success, User, accessToken } = res.data;
//       if (!success) throw new Error("Login failed");

//       const userObject = {
//         userId: User.userId,
//         username: User.username,
//         email: User.email,
//         role: User.role,
//         companyId: User.companyId,
//         token: accessToken,
//       };

//       localStorage.setItem("user", JSON.stringify(userObject));
//       localStorage.setItem("token", accessToken);

//       await login();

//       navigate(`/users/useraccount/${User.userId}`, { replace: true });
//       showToast("Login successful", "success");
//     } catch (err: any) {
//       setErrors({ server: err?.response?.data?.message || "Login failed" });
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   /* ===== Forgot Password APIs ===== */
//   const handleSendOtp = async () => {
//     try {
//       await axiosInstance.post("/auth/forgetPasswordSendOtp", { email });
//       setStep(2);
//       setForgetError(null);
//       setSuccessMsg("OTP sent to your email");
//     } catch (err: any) {
//       setForgetError(err?.response?.data?.message || "Failed to send OTP");
//     }
//   };

//   const handleVerifyOtp = async () => {
//     try {
//       const res = await axiosInstance.post("/auth/verifyOtpPassword", { email, otp });
//       if (res.data.success) {
//         setStep(3);
//         setForgetError(null);
//         setSuccessMsg("OTP verified");
//       } else {
//         setForgetError("Invalid OTP");
//       }
//     } catch {
//       setForgetError("OTP verification failed");
//     }
//   };

//   const handleResetPassword = async () => {
//     try {
//       const res = await axiosInstance.put("/auth/forgetPassword", {
//         email,
//         password: newPassword,
//       });
//       if (res.data.success) {
//         setSuccessMsg("Password reset successfully");
//         setTimeout(() => {
//           setShowForgetModal(false);
//           setStep(1);
//           setOtp("");
//           setNewPassword("");
//         }, 1500);
//       }
//     } catch {
//       setForgetError("Password reset failed");
//     }
//   };

//   return (
//     <>
//       <AlertContainer />
//       <UserLoginHeader />

//       <div className="flex min-h-screen items-center justify-center bg-gray-50">
//         <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">
//           <h2 className="text-xl font-semibold text-center mb-6">
//             {companyData?.companyName || "User"} Login
//           </h2>

//           {errors.server && (
//             <p className="text-red-600 text-sm mb-3">{errors.server}</p>
//           )}

//           <form onSubmit={onSubmit} className="space-y-4">
//             <input
//               type="email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               placeholder="Email"
//               className="w-full border rounded px-3 py-2"
//             />

//             <input
//               type="password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               placeholder="Password"
//               className="w-full border rounded px-3 py-2"
//             />

//             <button
//               disabled={submitting}
//               className="w-full bg-blue-600 text-white py-2 rounded"
//             >
//               {submitting ? "Logging in..." : "Login"}
//             </button>
//           </form>

//           {/* Forgot Password */}
//           <p
//             onClick={() => setShowForgetModal(true)}
//             className="text-center text-sm text-blue-600 mt-4 cursor-pointer"
//           >
//             Forgot Password?
//           </p>

//           <Link
//             to={`/company/${seoUrl}/managerAddUser`}
//             className="block text-center text-sm text-blue-600 mt-3"
//           >
//             Register
//           </Link>
//         </div>
//       </div>

//       {/* ===== Forgot Password Modal ===== */}
//       {showForgetModal && (
//         <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
//           <div className="bg-white p-6 rounded-lg w-full max-w-md">
//             <h3 className="text-lg font-semibold mb-4">Reset Password</h3>

//             {forgetError && <p className="text-red-600 text-sm">{forgetError}</p>}
//             {successMsg && <p className="text-green-600 text-sm">{successMsg}</p>}

//             {step === 1 && (
//               <>
//                 <input
//                   type="email"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   placeholder="Enter email"
//                   className="w-full border px-3 py-2 mb-4"
//                 />
//                 <button onClick={handleSendOtp} className="btn-primary w-full">
//                   Send OTP
//                 </button>
//               </>
//             )}

//             {step === 2 && (
//               <>
//                 <input
//                   value={otp}
//                   onChange={(e) => setOtp(e.target.value)}
//                   placeholder="Enter OTP"
//                   className="w-full border px-3 py-2 mb-4"
//                 />
//                 <button onClick={handleVerifyOtp} className="btn-primary w-full">
//                   Verify OTP
//                 </button>
//               </>
//             )}

//             {step === 3 && (
//               <>
//                 <div className="relative mb-4">
//                   <input
//                     type={showPassword ? "text" : "password"}
//                     value={newPassword}
//                     onChange={(e) => setNewPassword(e.target.value)}
//                     placeholder="New password"
//                     className="w-full border px-3 py-2"
//                   />
//                   <span
//                     onClick={() => setShowPassword(!showPassword)}
//                     className="absolute right-3 top-2 cursor-pointer"
//                   >
//                     {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
//                   </span>
//                 </div>
//                 <button onClick={handleResetPassword} className="btn-primary w-full">
//                   Update Password
//                 </button>
//               </>
//             )}
//           </div>
//         </div>
//       )}

//       <Footer />
//     </>
//   );
// };

// export default UserLogin;


// import React, { useEffect, useState } from "react";
// import { useNavigate, useParams, Link } from "react-router-dom";
// import axiosInstance from "../../../utils/axiosInstance";
// import { useAuth } from "../../../context/AuthContext";
// import { showToast, AlertContainer } from "../../../components/AlertBox";
// import UserLoginHeader from "./userloginheader";
// import Footer from "../../../components/Homepage/Footer";
// import { Eye, EyeOff, Mail, Lock } from "lucide-react";

// interface CompanyData {
//   companyId: string;
//   companyName: string;
//   companyLogo: string;
//   seoUrl: string;
// }

// const UserLogin: React.FC = () => {
//   const { seoUrl } = useParams<{ seoUrl: string }>();
//   const navigate = useNavigate();
//   const { login } = useAuth();

//   const [companyData, setCompanyData] = useState<CompanyData | null>(null);
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [errors, setErrors] = useState<{ email?: string; password?: string; server?: string }>({});
//   const [submitting, setSubmitting] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);

//   /* ===== Forgot Password ===== */
//   const [showForgetModal, setShowForgetModal] = useState(false);
//   const [step, setStep] = useState(1);
//   const [otp, setOtp] = useState("");
//   const [newPassword, setNewPassword] = useState("");
//   const [forgetError, setForgetError] = useState<string | null>(null);
//   const [successMsg, setSuccessMsg] = useState<string | null>(null);

//   useEffect(() => {
//     const fetchCompany = async () => {
//       try {
//         const res = await axiosInstance.get(`/company/${seoUrl}`);
//         setCompanyData(res.data);
//       } catch {
//         showToast("Unable to load company details", "error");
//       }
//     };
//     if (seoUrl) fetchCompany();
//   }, [seoUrl]);

//   const validate = () => {
//     const err: any = {};
//     if (!email.trim()) err.email = "Email is required";
//     else if (!/\S+@\S+\.\S+/.test(email)) err.email = "Enter valid email";
//     if (!password.trim()) err.password = "Password is required";
//     setErrors(err);
//     return Object.keys(err).length === 0;
//   };

//   const onSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!validate()) return;
//     setSubmitting(true);

//     try {
//       const res = await axiosInstance.post(`/auth/companyLogin`, {
//         email,
//         password,
//         seoUrl,
//       });

//       const { success, User, accessToken } = res.data;
//       if (!success) throw new Error("Login failed");

//       localStorage.setItem(
//         "user",
//         JSON.stringify({
//           userId: User.userId,
//           username: User.username,
//           email: User.email,
//           role: User.role,
//           companyId: User.companyId,
//           token: accessToken,
//         })
//       );
//       localStorage.setItem("token", accessToken);

//       await login();
//       navigate(`/users/useraccount/${User.userId}`, { replace: true });
//       showToast("Login successful", "success");
//     } catch (err: any) {
//       setErrors({ server: err?.response?.data?.message || "Login failed" });
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   return (
//     <>
//       <AlertContainer />
//       <UserLoginHeader />

//       {/* ===== Background ===== */}
//       <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center px-4">
//         <div className="w-full max-w-md">
//           {/* ===== Card ===== */}
//           <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-2xl border border-gray-100 overflow-hidden">
            
//             {/* ===== Header ===== */}
//             <div className="bg-gradient-to-r from-[#274782] to-[#352E6B] px-8 py-8 text-center">
//               <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
//                 <Lock className="text-white" size={32} />
//               </div>
//               <h2 className="text-2xl font-bold text-white">
//                 {companyData?.companyName || "User"} Login
//               </h2>
//               <p className="text-blue-100 text-sm mt-1">
//                 Sign in to continue
//               </p>
//             </div>

//             {/* ===== Form ===== */}
//             <form onSubmit={onSubmit} className="px-8 py-8 space-y-5">
//               {errors.server && (
//                 <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
//                   {errors.server}
//                 </div>
//               )}

//               {/* Email */}
//               <div>
//                 <label className="text-sm font-semibold text-gray-700 mb-2 block">
//                   Email Address
//                 </label>
//                 <div className="relative">
//                   <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
//                   <input
//                     type="email"
//                     value={email}
//                     onChange={(e) => setEmail(e.target.value)}
//                     placeholder="Enter your email"
//                     className={`w-full pl-11 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#275981]/20
//                       ${errors.email ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-[#275981]"}`}
//                   />
//                 </div>
//                 {errors.email && (
//                   <p className="text-xs text-red-500 mt-1">{errors.email}</p>
//                 )}
//               </div>

//               {/* Password */}
//               <div>
//                 <label className="text-sm font-semibold text-gray-700 mb-2 block">
//                   Password
//                 </label>
//                 <div className="relative">
//                   <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
//                   <input
//                     type={showPassword ? "text" : "password"}
//                     value={password}
//                     onChange={(e) => setPassword(e.target.value)}
//                     placeholder="Enter your password"
//                     className={`w-full pl-11 pr-12 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#275981]/20
//                       ${errors.password ? "border-red-400 bg-red-50" : "border-gray-200 focus:border-[#275981]"}`}
//                   />
//                   <button
//                     type="button"
//                     onClick={() => setShowPassword(!showPassword)}
//                     className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#275981]"
//                   >
//                     {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
//                   </button>
//                 </div>
//                 {errors.password && (
//                   <p className="text-xs text-red-500 mt-1">{errors.password}</p>
//                 )}
//               </div>

//               {/* Button */}
//               <button
//                 disabled={submitting}
//                 className="w-full bg-gradient-to-r from-[#274782] to-[#352E6B] text-white py-3.5 rounded-xl font-semibold shadow-lg hover:scale-[1.02] transition"
//               >
//                 {submitting ? "Signing in..." : "Sign In"}
//               </button>

//               {/* Forgot */}
//               <p
//                 onClick={() => setShowForgetModal(true)}
//                 className="text-center text-sm text-[#275981] cursor-pointer hover:underline"
//               >
//                 Forgot your password?
//               </p>

//               <Link
//                 to={`/company/${seoUrl}/managerAddUser`}
//                 className="block text-center text-sm text-[#275981]"
//               >
//                 Register
//               </Link>
//             </form>
//           </div>

//           <p className="text-center text-xs text-gray-500 mt-6">
//           </p>
//         </div>
//       </div>

//       <Footer />
//     </>
//   );
// };

// export default UserLogin;



import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import axiosInstance from "../../../utils/axiosInstance";
import { useAuth } from "../../../context/AuthContext";
import { showToast, AlertContainer } from "../../../components/AlertBox";
import UserLoginHeader from "./userloginheader";
import Footer from "../../../components/Homepage/Footer";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";

interface CompanyData {
  companyId: string;
  companyName: string;
  companyLogo: string;
  seoUrl: string;
}

const UserLogin: React.FC = () => {
  const { seoUrl } = useParams<{ seoUrl: string }>();
  const navigate = useNavigate();
  const { login } = useAuth();

  const [companyData, setCompanyData] = useState<CompanyData | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; server?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  /* ===== Forgot Password States ===== */
  const [showForgetModal, setShowForgetModal] = useState(false);
  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [forgetError, setForgetError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  /* ===== Load Company ===== */
  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const res = await axiosInstance.get(`/company/${seoUrl}`);
        setCompanyData(res.data);
      } catch {
        showToast("Unable to load company details", "error");
      }
    };
    if (seoUrl) fetchCompany();
  }, [seoUrl]);

  /* ===== Login Validation ===== */
  const validate = () => {
    const err: any = {};
    if (!email.trim()) err.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) err.email = "Enter valid email";
    if (!password.trim()) err.password = "Password is required";
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  /* ===== Login Submit ===== */
const onSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!validate()) return;
  setSubmitting(true);
  setErrors({});

  try {
    const res = await axiosInstance.post(`/auth/companyLogin`, {
      email,
      password,
      seoUrl,
    });

    const { success, User, accessToken } = res.data;

    if (!success || !User || !accessToken) {
      throw new Error("Invalid login response");
    }

    // ✅ SAME AS FIRST WORKING CODE
    const userObject = {
      userId: User.userId,
      username: User.username,
      email: User.email,
      role: User.role,
      companyId: User.companyId,
      token: accessToken,
    };

    localStorage.setItem("user", JSON.stringify(userObject));

    // ✅ CRITICAL KEYS (missing before)
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("token", accessToken);
    localStorage.setItem("role", User.role);
    localStorage.setItem("userId", User.userId);
    localStorage.setItem("username", User.username);
    localStorage.setItem("companyId", User.companyId);

    if (companyData) {
      localStorage.setItem("companySeoUrl", companyData.seoUrl);
      localStorage.setItem("companyName", companyData.companyName);
    }

    await login();

    // ✅ Role based navigation
    if (User.role === "manager") {
      navigate(`/managerusers/list/${User.userId}`, { replace: true });
    } else {
      navigate(`/users/useraccount/${User.userId}`, { replace: true });
    }

    showToast("Login successful", "success");
  } catch (err: any) {
    setErrors({
      server: err?.response?.data?.message || "Login failed",
    });
  } finally {
    setSubmitting(false);
  }
};


  /* ===== Forgot Password APIs ===== */

  // Step 1 – Send OTP
  const handleSendOtp = async () => {
    if (!email.trim()) {
      setForgetError("Email is required");
      return;
    }
    try {
      await axiosInstance.post("/auth/forgetPasswordSendOtp", { email });
      setForgetError(null);
      setSuccessMsg("OTP sent to your email");
      setStep(2);
    } catch (err: any) {
      setForgetError(err?.response?.data?.message || "Error sending OTP");
    }
  };

  // Step 2 – Verify OTP
  const handleVerifyOtp = async () => {
    try {
      const res = await axiosInstance.post("/auth/verifyOtpPassword", { email, otp });
      if (res.data.success) {
        setSuccessMsg("OTP verified");
        setForgetError(null);
        setStep(3);
      } else {
        setForgetError(res.data.message || "Invalid OTP");
      }
    } catch (err: any) {
      setForgetError(err?.response?.data?.message || "OTP verification failed");
    }
  };

  // Step 3 – Update Password
  const handleForgetPassword = async () => {
    if (!newPassword.trim()) {
      setForgetError("New password required");
      return;
    }
    try {
      const res = await axiosInstance.put("/auth/forgetPassword", {
        email,
        password: newPassword,
      });
      if (res.data.success) {
        setSuccessMsg("Password updated successfully");
        setTimeout(() => {
          setShowForgetModal(false);
          setStep(1);
          setOtp("");
          setNewPassword("");
        }, 1500);
      } else {
        setForgetError(res.data.message || "Password update failed");
      }
    } catch (err: any) {
      setForgetError(err?.response?.data?.message || "Error updating password");
    }
  };

  return (
    <>
      <AlertContainer />
      <UserLoginHeader />

      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center px-4">
        <div className="w-full max-w-md">
          <div className="bg-white/70 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden">

            {/* Header */}
            <div className="bg-gradient-to-r from-[#274782] to-[#352E6B] px-8 py-8 text-center">
              <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="text-white" size={32} />
              </div>
              <h2 className="text-2xl font-bold text-white">
                {companyData?.companyName || "User"} Login
              </h2>
              <p className="text-blue-100 text-sm mt-1">Sign in to continue</p>
            </div>

            {/* Form */}
            <form onSubmit={onSubmit} className="px-8 py-8 space-y-5">
              {errors.server && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
                  {errors.server}
                </div>
              )}

              {/* Email */}
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 py-3 border-2 rounded-xl focus:border-[#275981]"
                    placeholder="Enter Your email"
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-12 py-3 border-2 rounded-xl"
                     placeholder="Enter your password"

                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </button>
                </div>
              </div>

              <button className="w-full bg-gradient-to-r from-[#274782] to-[#352E6B] text-white py-3.5 rounded-xl">
                {submitting ? "Signing in..." : "Sign In"}
              </button>

              <p
                onClick={() => setShowForgetModal(true)}
                className="text-center text-sm text-[#275981] cursor-pointer hover:underline"
              >
                Forgot your password?
              </p>

              <Link
                to={`/company/${seoUrl}/managerAddUser`}
                className="block text-center text-sm text-[#275981]"
              >
                Register
              </Link>
            </form>
          </div>
        </div>
      </div>

      {/* ===== Forgot Password Modal ===== */}
      {showForgetModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl w-full max-w-md p-6">
            {forgetError && <p className="text-red-500 text-sm">{forgetError}</p>}
            {successMsg && <p className="text-green-600 text-sm">{successMsg}</p>}

            {step === 1 && (
              <>
                <input value={email} onChange={(e) => setEmail(e.target.value)} className="w-full border p-2 mb-4" placeholder="Email" />
                <button onClick={handleSendOtp} className="w-full bg-blue-600 text-white py-2 rounded">Send OTP</button>
              </>
            )}

            {step === 2 && (
              <>
                <input value={otp} onChange={(e) => setOtp(e.target.value)} className="w-full border p-2 mb-4" placeholder="OTP" />
                <button onClick={handleVerifyOtp} className="w-full bg-blue-600 text-white py-2 rounded">Verify OTP</button>
              </>
            )}

            {step === 3 && (
              <>
                <input value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full border p-2 mb-4" placeholder="New Password" />
                <button onClick={handleForgetPassword} className="w-full bg-green-600 text-white py-2 rounded">Update Password</button>
              </>
            )}
           
          </div>
          
        </div>
      )}

      <Footer />
    </>
  );
};

export default UserLogin;
