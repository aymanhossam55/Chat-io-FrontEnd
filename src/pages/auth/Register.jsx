import leftImage from "../../assets/Login_photo.png";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "react-toastify";
import siteMap from "../../sitemap";
import Logo from "../../components/common/Logo";
import { apiRequest, ApiError, getFieldErrors, getAuthErrorMessage } from "../../utils/api";
import { registerSchema, validateWithSchema } from "../../utils/validation";

const Register = () => {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [userName, setUserName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [termsAccepted, setTermsAccepted] = useState(false);

  const handleRegister = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    const form = {
      name: fullName.trim(),
      username: userName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      password,
      confirmPassword
    };
    const validation = validateWithSchema(registerSchema, form);
    if (validation.errors.length) {
      setErrors(validation.fieldErrors);
      return;
    }
    if (!termsAccepted) {
      setErrors({ terms: "Please accept the Terms and Privacy Policies" });
      return;
    }

    setIsSubmitting(true);
    try {
      const data = await apiRequest("/api/user/register", {
        method: "POST",
        body: validation.value
      });
      toast.success(data.message || "Registration successful");
      navigate(siteMap.verify.path, { replace: true });
    } catch (error) {
      const fieldErrors = getFieldErrors(error);
      if (error instanceof ApiError && error.status === 400) {
        const message = error.message.toLowerCase();
        if (message.includes("email")) fieldErrors.email = error.message;
        else if (message.includes("username")) fieldErrors.username = error.message;
        else if (message.includes("phone")) fieldErrors.phone = error.message;
      }
      setErrors(fieldErrors);
      const message = getAuthErrorMessage(error instanceof ApiError ? error : new ApiError("Registration failed"));
      if (message) toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-shell flex min-h-dvh flex-col lg:flex-row">
      {/* Left side */}
      <div className="auth-visual hidden w-full p-8 text-white lg:flex lg:w-[46%] lg:p-12">
        <div className="flex flex-col justify-center items-center w-full">
          <img
            src={leftImage}
            alt="Welcome Image"
            className="mb-6 w-[min(70%,31rem)]"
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

      {/* Right side (Register form) */}
      <div className="relative flex w-full flex-1 items-center justify-center overflow-y-auto p-5 sm:p-8 lg:p-10">
        <div className="auth-card my-4">
        <Logo
          containerClass="absolute top-8 right-8"
          imgClass="w-10 lg:w-16 rounded-full"
        />

        <h2 className="text-2xl lg:text-3xl font-bold">Register</h2>
        <p className="text-sm mb-4 lg:mb-6">
          Lets get you all set up so you can access your personal account.
        </p>

        <form onSubmit={handleRegister}>
          <div className="flex flex-col lg:flex-row space-y-4 lg:space-y-0 lg:space-x-4 mb-5">
            <div className="flex flex-col w-full">
              <label className="block text-sm mb-2 font-semibold text-muted">
                Full Name
              </label>
              <input
                type="text"
                placeholder="ex: Amr Osama"
                className="input input-bordered w-full"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                onInput={() => setErrors((current) => ({ ...current, name: undefined }))}
                required
              />
              {errors.name && <p className="mt-1 text-sm text-error">{errors.name}</p>}
            </div>

            <div className="flex flex-col w-full">
              <label className="block text-sm mb-2 font-semibold text-muted">
                UserName
              </label>
              <input
                type="text"
                placeholder="ex: Amr"
                className="input input-bordered w-full"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                onInput={() => setErrors((current) => ({ ...current, username: undefined }))}
                required
              />
              {errors.username && <p className="mt-1 text-sm text-error">{errors.username}</p>}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row space-y-4 lg:space-y-0 lg:space-x-4 mb-5">
            <div className="flex flex-col w-full">
              <label className="block text-sm mb-2 font-semibold text-muted">
                Email
              </label>
              <input
                type="email"
                placeholder="example@gmail.com"
                className="input input-bordered w-full"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onInput={() => setErrors((current) => ({ ...current, email: undefined }))}
                required
              />
              {errors.email && <p className="mt-1 text-sm text-error">{errors.email}</p>}
            </div>
            <div className="flex flex-col w-full">
              <label className="block text-sm mb-2 font-semibold text-muted">
                Phone Number
              </label>
              <input
                type="tel"
                placeholder="ex: 0123456789"
                className="input input-bordered w-full"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onInput={() => setErrors((current) => ({ ...current, phone: undefined }))}
                required
              />
              {errors.phone && <p className="mt-1 text-sm text-error">{errors.phone}</p>}
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm mb-2 font-semibold text-muted">
              Password
            </label>
            <input
              type="password"
              placeholder="Password"
              className="input input-bordered w-full"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onInput={() => setErrors((current) => ({ ...current, password: undefined }))}
              required
              minLength={8}
            />
            {errors.password && <p className="mt-1 text-sm text-error">{errors.password}</p>}
          </div>

          <div className="mb-4">
            <label className="block text-sm mb-2 font-semibold text-muted">
              Confirm Password
            </label>
            <input
              type="password"
              placeholder="Confirm Password"
              className="input input-bordered w-full"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              onInput={() => setErrors((current) => ({ ...current, confirmPassword: undefined }))}
              required
              minLength={8}
            />
            {errors.confirmPassword && <p className="mt-1 text-sm text-error">{errors.confirmPassword}</p>}
          </div>

          <label className="flex items-start gap-2 mb-2 mt-6">
            <input
              type="checkbox"
              className="checkbox checkbox-primary mt-0.5"
              checked={termsAccepted}
              onChange={(e) => {
                setTermsAccepted(e.target.checked);
                setErrors((current) => ({ ...current, terms: undefined }));
              }}
            />
            <span>I agree to the Terms and Privacy Policies</span>
          </label>
          {errors.terms && <p className="mb-4 text-sm text-error">{errors.terms}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn btn-primary w-full h-12 text-lg mb-4"
          >
            {isSubmitting ? "Creating account..." : "Register"}
          </button>
        </form>

        <div className="text-center">
          <p>
            Already have an Account?{" "}
            <Link
              to={siteMap.login.path}
              className="text-primary hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
      </div>
    </div>
  );
};

export default Register;
