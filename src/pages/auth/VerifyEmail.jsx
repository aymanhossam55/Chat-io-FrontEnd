import leftImage from "../../assets/Verify_photo.png";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "react-toastify";
import siteMap from "./../../sitemap";
import Logo from "./../../components/common/Logo";
import { apiRequest, ApiError } from "../../utils/api";
import { validateWithSchema, verificationSchema } from "../../utils/validation";

const VerifyEmail = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleVerify = async () => {
    if (isSubmitting) return;
    const validation = validateWithSchema(verificationSchema, {
      email,
      verificationCode: code.trim()
    });
    if (validation.errors.length) {
      validation.errors.forEach((message) => toast.error(message));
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
      toast.error(error instanceof ApiError ? error.message : "Verification failed");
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
          <h2 className="text-2xl lg:text-3xl font-bold mb-4 lg:mb-6">Verify Code</h2>
          <p className="text-sm mb-4 lg:mb-6">Enter the authentication code sent to your email.</p>

          <div className="mb-5">
            <label className="block text-sm mb-2 font-semibold text-neutral">Enter Your Email</label>
            <input type="text" placeholder="Enter the Email" className="input input-bordered w-full" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="mb-5">
            <label className="block text-sm mb-2 font-semibold text-neutral">Enter Code</label>
            <input type="text" placeholder="Enter the code" className="input input-bordered w-full" value={code} onChange={(e) => setCode(e.target.value)} />
          </div>
          <button onClick={handleVerify} disabled={isSubmitting} className="btn btn-primary w-full h-12 text-lg mb-4">
            {isSubmitting ? "Verifying..." : "Verify"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
