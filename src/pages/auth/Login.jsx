import leftImage from "../../assets/Login_photo.png";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { login } from "../../redux/reducers/userReducer";
import { useState } from "react";
import { toast } from "react-toastify";
import siteMap from "../../sitemap";
import Logo from "../../components/common/Logo";
import { apiRequest, ApiError, getFieldErrors, getAuthErrorMessage } from "../../utils/api";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const handleLogin = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;
    const nextErrors = {};
    if (!email.trim()) nextErrors.email = "Email, username, or phone is required";
    if (!password) nextErrors.password = "Password is required";
    else if (password.length < 8) nextErrors.password = "Password must be at least 8 characters";
    else if (password.length > 128) nextErrors.password = "Password is too long";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setIsSubmitting(true);
    try {
      const data = await apiRequest("/api/user/login", {
        method: "POST",
        body: { email: email.trim(), password }
      });
      if (!data?.user?._id) {
        throw new ApiError("Login response did not include a valid user.", 500);
      }
      dispatch(login(data.user));
      toast.success("Welcome back");
      navigate(siteMap.home.path, { replace: true });
    } catch (error) {
      const nextErrors = getFieldErrors(error);
      if (error instanceof ApiError && error.status === 401) nextErrors.password = "Incorrect credentials";
      if (error instanceof ApiError && error.status === 403) nextErrors.email = "Please verify your email first";
      if (error instanceof ApiError && error.status === 400) {
        const message = error.message.toLowerCase();
        if (message.includes("verify")) {
          nextErrors.email = "Please verify your email before logging in";
        } else if (message.includes("incorrect") || message.includes("password")) {
          nextErrors.password = "Incorrect email, username, phone, or password";
        } else if (message.includes("not found")) {
          nextErrors.email = "No account matches these login details";
        }
      }
      setErrors((current) => ({ ...current, ...nextErrors }));
      const message = getAuthErrorMessage(error instanceof ApiError ? error : new ApiError("Login failed"));
      if (error instanceof ApiError && error.status === 403) {
        toast.info("Please verify your email first");
      } else if (message) {
        toast.error(message);
      }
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

      {/* Right side (Login form) */}
      <div className="relative flex w-full flex-1 items-center justify-center p-5 sm:p-8 lg:p-12">
        <div className="auth-card">
        <Logo
          containerClass="absolute top-8 right-8"
          imgClass="w-10 md:w-16 rounded-full"
        />

        <h2 className="text-2xl lg:text-3xl font-bold">Login</h2>
        <p className="text-sm mb-4 lg:mb-6">Login to access your account</p>

        <form onSubmit={handleLogin}>
        <div className="mb-5">
          <label className="block text-sm mb-2 font-semibold text-muted">
            Email or Username or Phone
          </label>
          <input
            type="text"
            placeholder="example@gmail.com or 0123456789 or username"
            className="input input-bordered h-12 w-full"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onInput={() => setErrors((current) => ({ ...current, email: undefined }))}
            disabled={isSubmitting}
          />
          {errors.email && <p className="mt-1 text-sm text-error">{errors.email}</p>}
        </div>

        <div className="mb-5">
          <label className="block text-sm mb-2 font-semibold text-muted">
            Password
          </label>
          <input
            type="password"
            placeholder="Password"
            className="input input-bordered h-12 w-full"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onInput={() => setErrors((current) => ({ ...current, password: undefined }))}
            required
            minLength={8}
            disabled={isSubmitting}
          />
          {errors.password && <p className="mt-1 text-sm text-error">{errors.password}</p>}
        </div>

        <div className="flex items-center justify-between mb-6">
          <Link
            to={siteMap.forgotPassword.path}
            className="text-sm text-primary hover:underline"
          >
            Forgot Password
          </Link>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn btn-primary mb-4 h-12 w-full text-base"
        >
          {isSubmitting ? "Signing in..." : "Login"}
        </button>

        <div className="text-center">
          <p>
            Don&apos;t have an account?
            <Link
              to={siteMap.register.path}
              className="text-primary hover:underline"
            >
              {" "}
              Sign up
            </Link>
          </p>
        </div>
        </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
