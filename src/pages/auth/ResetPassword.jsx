import { useState } from "react";
import leftImg from "../../assets/Verify_photo.png";
import { Link, useNavigate, useParams } from "react-router-dom";
import { IoIosArrowBack } from "react-icons/io";
import { toast } from "react-toastify";
import { FaRegEyeSlash } from "react-icons/fa";
import siteMap from "../../sitemap";
import Logo from "../../components/common/Logo";
import { apiRequest, ApiError, getFieldErrors } from "../../utils/api";
import { passwordSchema } from "../../utils/validation";

const intialState = {
  password: "",
  confirmPassword: ""
};

export default function ResetPassword() {
  const [passwordViability, setPasswordViability] = useState(false);
  const [confirmPasswordViability, setConfirmPasswordViability] =
    useState(false);
  const [formError, setFormError] = useState(null);
  const { restToken } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(intialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const handleChange = (e) => {
    setFormError(null);
    if (e.target.name === "confirmPassword") {
      if (formData.password !== e.target.value) {
        setFormError("Password does not match");
      } else {
        setFormError(null);
      }
    }
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const handleOnSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    if (passwordSchema.validate(formData.password).error) {
      setFormError("Use 8–128 characters with uppercase, lowercase, number, and symbol");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setFormError("Passwords do not match");
      return;
    }
    setFormError(null);
    setIsSubmitting(true);
    try {
      const data = await apiRequest(`/api/user/reset-password/${encodeURIComponent(restToken)}`, {
        method: "POST",
        body: { password: formData.password, confirmPassword: formData.confirmPassword }
      });
      toast.success(data.message || "Password reset successful");
      navigate(siteMap.login.path);
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      if (fieldErrors.password) setFormError(fieldErrors.password);
      if (error instanceof ApiError) {
        if ([502, 503, 504].includes(error.status)) toast.error("Server unavailable. Please try again");
        else if (error.status === 429) toast.error("Too many requests. Please wait and try again");
        else if (error.status === 400) setFormError(error.message || "Reset link is invalid or expired");
        else if (error.status !== 400) toast.error(error.message || "Password reset failed");
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  return (
    <div className="auth-shell flex min-h-dvh flex-col lg:flex-row">
      {/* Left side */}
      <div className="auth-visual hidden w-full md:flex lg:w-[46%] p-8 text-white justify-center items-center">
        <div className="flex flex-col justify-center items-center w-full">
          <img
            src={leftImg}
            alt="Welcome Image"
            className="w-1/2 lg:w-1/3 mb-4 lg:mb-8"
          />
          <h1 className="text-2xl lg:text-4xl font-bold mb-4 lg:mb-6 text-center">
            Welcome To Chat Community
          </h1>
          <p className="text-sm lg:text-lg text-center">
            This website to cover all people against world to talk with each
            others
          </p>
        </div>
      </div>
      {/* Right side */}
      <div className="relative flex w-full flex-1 items-center justify-center p-5 sm:p-8 lg:p-12">
        <div className="auth-card">
        <Logo
          containerClass="absolute top-8 right-8"
          imgClass="w-10 md:w-16 rounded-full"
        />
        <Link
          className="link link-primary flex justify-start self-start items-center"
          to={siteMap.login.path}
        >
          <IoIosArrowBack className="text-primary" />
          Back to Login
        </Link>
        <div className="mb-6 self-start">
          <h1 className="text-2xl font-bold text-left capitalize">
            set new password
          </h1>
          <p className="text-xs capitalize">
            Your previous password has been reset. Please set a new password
            for your account.
          </p>
        </div>
        <form
          method="post"
          className="w-full self-start flex flex-col gap-5"
          onSubmit={handleOnSubmit}
        >
          <label
            htmlFor="password"
            className="relative flex flex-col gap-3 w-full"
          >
            <span className="text-xl capitalize">new password</span>
            <div className="relative w-full">
              <input
                type={passwordViability ? "text" : "password"}
                className="input input-bordered w-full"
                name="password"
                required
                minLength={8}
                value={formData.password}
                onChange={handleChange}
              />
              <span
                className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer"
                onClick={() => setPasswordViability((prev) => !prev)}
              >
                <FaRegEyeSlash />
              </span>
            </div>
          </label>
          <label
            htmlFor="confirmPassword"
            className="relative flex flex-col gap-3 w-full"
          >
            <span className="text-xl capitalize">confirm password</span>
            <div className="relative w-full">
              <input
                type={confirmPasswordViability ? "text" : "password"}
                className="input input-bordered w-full"
                name="confirmPassword"
                required
                minLength={8}
                value={formData.confirmPassword}
                onChange={handleChange}
              />
              <span
                className="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer"
                onClick={() => setConfirmPasswordViability((prev) => !prev)}
              >
                <FaRegEyeSlash />
              </span>
            </div>
            {formError && (
              <span className="text-error text-sm">{formError}</span>
            )}
          </label>
          <button type="submit" disabled={isSubmitting} className="btn btn-primary w-full capitalize">
            {isSubmitting ? "Resetting password..." : "Set password"}
          </button>
        </form>
        </div>
      </div>
    </div>
  );
}
