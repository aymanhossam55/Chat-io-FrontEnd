import { useState } from "react";
import leftImg from "../../assets/forgot-password.png";
import { Link } from "react-router-dom";
import { IoIosArrowBack } from "react-icons/io";
import { toast } from "react-toastify";
import siteMap from "../../sitemap";
import Logo from "../../components/common/Logo";
import { apiRequest, ApiError, getFieldErrors } from "../../utils/api";
import { emailSchema } from "../../utils/validation";

const intialState = {
  username: ""
};

export default function ForgotPassword() {
  const [formDate, setFormData] = useState(intialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const handleChange = (e) => {
    setFormData({ ...formDate, [e.target.name]: e.target.value });
    setError("");
  };
  const handleOnSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    const validation = emailSchema.validate(formDate.username.trim());
    if (validation.error) {
      setError("Enter a valid email address");
      return;
    }
    setError("");
    setIsSubmitting(true);
    try {
      await apiRequest("/api/user/forgot-password", {
        method: "POST",
        body: { username: formDate.username.trim() }
      });
      toast.success("If an account exists for this email, a reset link has been sent");
    } catch (error) {
      if (error instanceof ApiError && [429, 502, 503, 504].includes(error.status)) {
        toast.error(error.status === 429 ? "Too many requests. Please wait and try again" : "Server unavailable. Please try again");
      } else if (error instanceof ApiError && error.status === 400) {
        const fieldErrors = getFieldErrors(error);
        setError(fieldErrors.email || fieldErrors.username || error.message || "Enter a valid email address");
      } else if (error instanceof ApiError && error.status === 404) {
        toast.success("If an account exists for this email, a reset link has been sent");
      } else {
        toast.error("Unable to process your request. Please try again");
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

        <h2 className="text-2xl lg:text-3xl font-bold mt-2 capitalize">
          forgot your password
        </h2>
        <p className="text-sm mb-4 lg:mb-6">
          Don&apos;t worry, happens to all of us. Enter your email below to
          recover your password.
        </p>

        <form
          method="post"
          className="w-full self-start flex flex-col gap-5"
          onSubmit={handleOnSubmit}
        >
          <label htmlFor="username" className="flex flex-col gap-3 w-full">
            <span className="text-xl">Email</span>
            <input
              placeholder="example@gmail.com"
              type="email"
              className="input input-bordered w-full"
              name="username"
              value={formDate.username}
              required
              disabled={isSubmitting}
              onChange={handleChange}
            />
            {error && <span className="text-sm text-error">{error}</span>}
          </label>
          <button type="submit" className="btn btn-primary w-full capitalize" disabled={isSubmitting}>
            {isSubmitting ? "Sending reset email..." : "Reset Your Password"}
          </button>
        </form>
        </div>
      </div>
    </div>
  );
}
