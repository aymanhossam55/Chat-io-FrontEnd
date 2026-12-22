import leftImage from "../../assets/Verify_photo.png";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "react-toastify";
import siteMap from "./../../sitemap";
import Logo from "./../../components/common/Logo";
import { apiRequest, ApiError, getFieldErrors } from "../../utils/api";
import { validateWithSchema, verificationSchema } from "../../utils/validation";

const VerifyEmail = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const handleVerify = async () => {
    if (isSubmitting) return;
    const validation = validateWithSchema(verificationSchema, {
      email: email.trim(),
      verificationCode: code.trim()
    });
    if (validation.errors.length) {
      const nextErrors = {};
      validation.errors.forEach((message) => {
        if (message.toLowerCase().includes("email")) nextErrors.email = message;
        else nextErrors.verificationCode = message;
      });
      setErrors(nextErrors);
      return;
    }
    setIsSubmitting(true);
    try {
      const data = await apiRequest("/api/user/verify", {
        method: "POST",
        body: validation.value
      });
      toast.success(data.message || "Email verified successfully");
      navigate(siteMap.login.path);
    } catch (error) {
      const message = error instanceof ApiError ? error.message : "";
      const fieldErrors = getFieldErrors(error);
      if (!fieldErrors.email && /email/i.test(message)) fieldErrors.email = message;
      if (!fieldErrors.verificationCode && /expired|invalid|already/i.test(message)) fieldErrors.verificationCode = message;
      setErrors(fieldErrors);
      if (error instanceof ApiError) {
        if (/expired/i.test(message)) toast.error("Verification code has expired");
        else if (/invalid/i.test(message)) toast.error("Invalid verification code");
        else if (/already/i.test(message)) toast.error("Email is already verified");
        else if (error.status === 429) toast.error("Too many requests. Please wait and try again");
        else if ([502, 503, 504].includes(error.status)) toast.error("Server unavailable. Please try again");
        else if (error.status !== 400) toast.error(message || "Verification failed");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-shell flex min-h-dvh flex-col lg:flex-row">
      <div className="auth-visual hidden w-full lg:flex lg:w-[46%] p-8 lg:p-12 text-white justify-center items-center">
        <div className="flex flex-col justify-center items-center w-full">
          <img src={leftImage} alt="Welcome Image" className="w-1/2 lg:w-1/3 mb-4 lg:mb-8" />
          <h1 className="text-2xl lg:text-4xl font-bold mb-4 lg:mb-6 text-center">Welcome To Chat Community</h1>
          <p className="text-sm lg:text-lg text-center">This website is for people to talk with each other.</p>
        </div>
      </div>

      <div className="relative flex w-full flex-1 items-center justify-center p-5 sm:p-8 lg:p-12">
        <div className="auth-card">
          <Logo containerClass="absolute top-8 right-8" imgClass="w-10 lg:w-16 rounded-full" />
          <form onSubmit={(event) => { event.preventDefault(); handleVerify(); }}>
          <h2 className="text-2xl lg:text-3xl font-bold mb-4 lg:mb-6">Verify Code</h2>
          <p className="text-sm mb-4 lg:mb-6">Enter the authentication code sent to your email.</p>

          <div className="mb-5">
            <label className="block text-sm mb-2 font-semibold text-muted">Enter Your Email</label>
            <input type="email" required placeholder="Enter the Email" className="input input-bordered w-full" value={email} onChange={(e) => { setEmail(e.target.value); setErrors((current) => ({ ...current, email: undefined })); }} disabled={isSubmitting} />
            {errors.email && <p className="mt-1 text-sm text-error">{errors.email}</p>}
          </div>
          <div className="mb-5">
            <label className="block text-sm mb-2 font-semibold text-muted">Enter Code</label>
            <input type="text" required minLength={6} maxLength={6} placeholder="Enter the code" className="input input-bordered w-full" value={code} onChange={(e) => { setCode(e.target.value); setErrors((current) => ({ ...current, verificationCode: undefined, code: undefined })); }} disabled={isSubmitting} />
            {(errors.verificationCode || errors.code) && <p className="mt-1 text-sm text-error">{errors.verificationCode || errors.code}</p>}
          </div>
          <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full h-12 text-lg mb-4">
            {isSubmitting ? "Verifying..." : "Verify"}
          </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
