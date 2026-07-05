import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useRegister } from '../hooks/useAPI';
import InputField from '../components/ui/InputField';
import BookyLogo from '../assets/Design System/Components/Booky.png';
// Use direct Booky image instead of Logo component
import EyeIcon from '../assets/Design System/Components/Iconify/eye.png';
import EyeOffIcon from '../assets/Design System/Components/Iconify/eye-off.png';

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<{
    name?: string;
    email?: string;
    phone?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const validateForm = () => {
    const newErrors: typeof errors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\d{10,}$/.test(formData.phone.replace(/\D/g, ''))) {
      newErrors.phone = 'Phone number is invalid';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Confirm password is required';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for this field when user starts typing
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const registerMutation = useRegister();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    registerMutation.mutate(
      {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        phone: formData.phone,
      },
      {
        onSuccess: () => {
          navigate('/login');
        },
        onError: (error: unknown) => {
          const axiosError = error as { response?: { data?: { message?: string } } };
          const message =
            axiosError.response?.data?.message || 'Register failed. Please try again.';
          setErrors((prev) => ({ ...prev, email: message }));
        },
      }
    );
  };

  return (
    <div
      style={{
        width: '100%',
        minHeight: '100vh',
        backgroundColor: '#FFFFFF',
        display: 'flex',
        justifyContent: 'center',
        paddingTop: '94px',
        paddingBottom: '217px',
        paddingLeft: '520px',
        paddingRight: '520px',
      }}
    >
      <style>{`
        @media (max-width: 768px) {
          body {
            padding: 0;
            margin: 0;
          }

          div[style*="94px"] {
            padding-top: 75px !important;
            padding-bottom: 80px !important;
            padding-left: 16px !important;
            padding-right: 16px !important;
          }

          .register-main-container {
            width: 345px !important;
          }

          .register-header {
            width: 345px !important;
          }

          .register-header h1 {
            width: 345px !important;
            font-size: 24px !important;
            line-height: 36px !important;
          }

          .register-header p {
            width: 345px !important;
            font-size: 14px !important;
            font-weight: 600 !important;
            line-height: 28px !important;
          }

          .register-form {
            width: 345px !important;
            gap: 16px !important;
          }

          .register-form > div {
            width: 345px !important;
          }

          .register-button {
            width: 345px !important;
          }

          .register-link-container {
            width: 352px !important;
          }

          .register-link-container span {
            font-size: 14px !important;
            font-weight: 600 !important;
          }

          .register-link-container a {
            font-size: 14px !important;
            font-weight: 700 !important;
          }
        }
      `}</style>

      {/* Main Container - Flex column */}
      <div
        className="register-main-container"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          width: '400px',
        }}
      >
        {/* Logo & Branding - Frame 37 */}
        <div style={{ width: '122px', height: '33px', marginBottom: '20px' }}>
          <img
            src={BookyLogo}
            alt="Booky Logo"
            width={122}
            height={33}
            style={{ width: '122px', height: '33px', objectFit: 'contain', display: 'block' }}
          />
        </div>

        {/* Header - Frame 1618873989 */}
        <div
          className="register-header"
          style={{
            width: '400px',
            marginBottom: '20px',
          }}
        >
          <h1
            style={{
              width: '400px',
              fontFamily: 'quicksand',
              fontSize: '28px',
              fontWeight: '700',
              lineHeight: '38px',
              letterSpacing: '-0.02em',
              color: '#0A0D12',
              margin: '0 0 8px 0',
              padding: '0',
            }}
          >
            Register
          </h1>
          <p
            style={{
              width: '400px',
              fontFamily: 'quicksand',
              fontSize: '15px',
              fontWeight: '400',
              lineHeight: '30px',
              letterSpacing: '-0.02em',
              color: '#414651',
              margin: '0',
              padding: '0',
            }}
          >
            Create your account to start borrowing books.
          </p>
        </div>

        {/* Form Container - Frame 1618873990 */}
        <form
          className="register-form"
          onSubmit={handleSubmit}
          style={{
            display: 'flex',
            flexDirection: 'column',
            width: '400px',
            gap: '20px',
            marginBottom: '16px',
          }}
        >
          {/* Name Field */}
          <div style={{ width: '400px' }}>
            <InputField
              label="Name"
              type="text"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              error={errors.name}
              name="name"
              autoComplete="name"
            />
          </div>

          {/* Email Field */}
          <div style={{ width: '400px' }}>
            <InputField
              label="Email"
              type="email"
              placeholder="your@email.com"
              value={formData.email}
              onChange={handleChange}
              error={errors.email}
              name="email"
              autoComplete="email"
            />
          </div>

          {/* Phone Field */}
          <div style={{ width: '400px' }}>
            <InputField
              label="Nomor Handphone"
              type="tel"
              placeholder="08123456789"
              value={formData.phone}
              onChange={handleChange}
              error={errors.phone}
              name="phone"
              autoComplete="tel"
            />
          </div>

          {/* Password Field */}
          <div style={{ width: '400px' }}>
            <InputField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              error={errors.password}
              icon={
                <img
                  src={showPassword ? EyeOffIcon : EyeIcon}
                  alt="Toggle password visibility"
                  style={{ width: '20px', height: '20px' }}
                />
              }
              onIconClick={() => setShowPassword(!showPassword)}
              name="password"
              autoComplete="new-password"
            />
          </div>

          {/* Confirm Password Field */}
          <div style={{ width: '400px' }}>
            <InputField
              label="Confirm Password"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={errors.confirmPassword}
              icon={
                <img
                  src={showConfirmPassword ? EyeOffIcon : EyeIcon}
                  alt="Toggle password visibility"
                  style={{ width: '20px', height: '20px' }}
                />
              }
              onIconClick={() => setShowConfirmPassword(!showConfirmPassword)}
              name="confirmPassword"
              autoComplete="new-password"
            />
          </div>

          {/* Submit Button */}
          <button
            className="register-button"
            type="submit"
            style={{
              width: '400px',
              height: '48px',
              backgroundColor: '#1C65DA',
              color: '#FDFDFD',
              borderRadius: '100px',
              border: 'none',
              outline: 'none',
              fontFamily: 'quicksand',
              fontSize: '16px',
              fontWeight: '700',
              lineHeight: '30px',
              letterSpacing: '-0.02em',
              cursor: 'pointer',
              transition: 'opacity 0.2s ease',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.opacity = '0.9')}
            onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
          >
            Submit
          </button>
        </form>

        {/* Login Container */}
        <div
          className="register-link-container"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            gap: '4px',
            height: '30px',
          }}
        >
          <span
            style={{
              fontFamily: 'quicksand',
              fontSize: '16px',
              fontWeight: '400',
              color: '#0A0D12',
              letterSpacing: '-0.02em',
            }}
          >
            Already have an account?
          </span>
          <a
            href="/login"
            style={{
              fontFamily: 'quicksand',
              fontSize: '16px',
              fontWeight: '700',
              color: '#1C65DA',
              textDecoration: 'none',
              letterSpacing: '-0.02em',
              cursor: 'pointer',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.textDecoration = 'underline')}
            onMouseLeave={(e) => (e.currentTarget.style.textDecoration = 'none')}
          >
            Log In
          </a>
        </div>
      </div>
    </div>
  );
}
