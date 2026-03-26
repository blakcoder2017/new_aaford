

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from "@/components/ui/use-toast"; // Assuming useToast is correctly configured
import { loginUser, logout } from '../store/slices/authSlice'; // Import logout action for deactivated users
import { AppDispatch, RootState } from '../store/store';

// NEW IMPORTS FOR CARD COMPONENTS
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// Logo imports (assuming paths are correct)
import careLogo from '../assets/images/care.png';
import aafordLogo from '../assets/images/aaford.png';
import ifadLogo from '../assets/images/ifad.jpg';
import gogLogo from '../assets/images/gog.png';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'; // Ensure these are imported

const logoImages = [
  { src: careLogo, alt: 'CARE Ghana' },
  { src: aafordLogo, alt: 'AAFORD' },
  { src: ifadLogo, alt: 'IFAD' },
  { src: gogLogo, alt: 'Government of Ghana' },
];

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const { loading, error } = useSelector((state: RootState) => state.auth);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Dispatch loginUser thunk. .unwrap() will throw the rejected value if the thunk fails.
      const result = await dispatch(loginUser({ email, password })).unwrap();
      const loggedInUser = result.data.user; // Access user data from the fulfilled payload

      // Check if the user's status is 'deactivated'
      if (loggedInUser.status === 'deactivated') {
        // Clear any token/user data that might have been briefly set by fulfilled action
        dispatch(logout());
        toast({
          title: "Login Failed",
          description: "Your account has been deactivated. Please contact support.",
          variant: "destructive",
        });
        return; // Stop the login process here
      }
      toast({
        title: "Login Successful",
        description: `Welcome back, ${loggedInUser.name}!`,
        variant: "default",
      });
      navigate('/');
    } catch (err: unknown) {
      
      console.error('Login failed:', err);
      let errorMessage = error || "An unexpected error occurred. Please try again.";
      if (typeof err === "string") {
        errorMessage = err;
      } else if (err instanceof Error) {
        errorMessage = err.message;
      }
      toast({
        title: "Login Failed",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-full max-w-4xl space-y-8">

        {/* Partner Logos */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6 text-center">Our Partners</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {logoImages.map((logo, index) => (
              <div
                key={index}
                className="flex items-center justify-center p-4 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <img src={logo.src} alt={logo.alt} className="max-h-16 max-w-full object-contain" />
              </div>
            ))}
          </div>
        </div>

        {/* Login Card */}
        <Card className="w-full max-w-md mx-auto">
          <CardHeader>
            <CardTitle className="text-2xl text-center">Login</CardTitle>
          </CardHeader>

          <CardContent>
            {/* The error state from Redux is automatically updated on loginUser.rejected */}
            {/* It will be displayed by the toast, so a dedicated error div is often redundant */}
            {/* Keeping it here for now if you prefer static display alongside toasts */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-800 mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4 relative">
              {/* Email Input */}
              <div className="relative">
                <Label htmlFor="email">Email</Label>
                <Mail className="absolute left-3 top-9 w-4 h-4 text-gray-400" />
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    // No need for clearError() here; errors are cleared by loginUser.pending/fulfilled
                  }}
                  placeholder="Enter your email"
                  className="pl-10"
                  disabled={loading}
                  required // Added required
                />
              </div>

              {/* Password Input */}
              <div className="relative">
                <Label htmlFor="password">Password</Label>
                <Lock className="absolute left-3 top-9 w-4 h-4 text-gray-400" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    // No need for clearError() here
                  }}
                  placeholder="Enter your password"
                  className="pl-10 pr-10"
                  required
                  disabled={loading} // Disabled while loading
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-9"
                  disabled={loading} // Disabled while loading
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 text-gray-400" />
                  ) : (
                    <Eye className="w-4 h-4 text-gray-400" />
                  )}
                </button>
              </div>

              {/* Forgot Password */}
              <div className="flex justify-end">
                {/* <button
                  type="button"
                  onClick={() => navigate('/forgot-password')}
                  className="text-sm text-blue-600 hover:underline"
                  disabled={loading} // Disabled while loading
                >
                  Forgot your password?
                </button> */}
              </div>

              {/* Submit Button */}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Logging in...' : 'Login'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Login;
