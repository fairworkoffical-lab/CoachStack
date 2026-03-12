'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { INDIAN_STATES } from '@/lib/utils';
import { Eye, EyeOff, CheckCircle2, ArrowRight, ArrowLeft, Building2, User, Mail, Lock, MapPin, Phone, Hash } from 'lucide-react';

type Step = 1 | 2 | 3;

interface FormData {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  instituteName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

function getPasswordStrength(password: string): { label: string; color: string; width: string } {
  if (password.length === 0) return { label: '', color: '', width: '0%' };
  if (password.length < 6) return { label: 'Weak', color: 'bg-red-500', width: '25%' };
  if (password.length < 8) return { label: 'Medium', color: 'bg-amber-500', width: '50%' };
  const hasUpper = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^A-Za-z0-9]/.test(password);
  const score = [hasUpper, hasNumber, hasSpecial].filter(Boolean).length;
  if (score >= 2 && password.length >= 8) return { label: 'Strong', color: 'bg-green-500', width: '100%' };
  return { label: 'Medium', color: 'bg-amber-500', width: '75%' };
}

export default function SignupPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [generalError, setGeneralError] = useState('');
  const [formData, setFormData] = useState<FormData>({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    instituteName: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    pincode: '',
  });

  const updateField = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
    setGeneralError('');
  };

  const validateStep1 = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Name is required';
    if (!formData.email.trim()) newErrors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = 'Enter a valid email';
    if (formData.password.length < 8) newErrors.password = 'Password must be at least 8 characters';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};
    if (!formData.instituteName.trim()) newErrors.instituteName = 'Institute name is required';
    if (!formData.city.trim()) newErrors.city = 'City is required';
    if (!formData.state) newErrors.state = 'Please select a state';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) setStep(2);
    else if (step === 2 && validateStep2()) setStep(3);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setGeneralError('');
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          password: formData.password,
          instituteName: formData.instituteName,
          phone: formData.phone,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Something went wrong. Please try again.');
      }

      // Save to localStorage for demo-mode personalization
      localStorage.setItem('cs_institute_name', formData.instituteName);
      localStorage.setItem('cs_owner_name', formData.fullName);
      localStorage.setItem('cs_phone', formData.phone);
      localStorage.setItem('cs_address', formData.address);
      localStorage.setItem('cs_city', formData.city);
      localStorage.setItem('cs_state', formData.state);
      localStorage.setItem('cs_pincode', formData.pincode);

      // Success — redirect to verify email page
      router.push(`/auth/verify-email?email=${encodeURIComponent(formData.email)}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setGeneralError(message);
    } finally {
      setLoading(false);
    }
  };

  const strength = getPasswordStrength(formData.password);

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-[#0F172A]">
            <span className="font-medium">Coach</span><span className="font-bold">Stack</span>
          </h1>
          <p className="text-[#475569] text-sm mt-1">Ek platform, poora institute.</p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center justify-center gap-2 mb-6">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                s <= step ? 'bg-[#1A56DB] text-white' : 'bg-[#E2E8F0] text-[#94A3B8]'
              }`}>
                {s < step ? <CheckCircle2 className="w-4 h-4" /> : s}
              </div>
              {s < 3 && (
                <div className={`w-12 h-0.5 ${s < step ? 'bg-[#1A56DB]' : 'bg-[#E2E8F0]'}`} />
              )}
            </div>
          ))}
        </div>

        <Card className="border border-[#E2E8F0] shadow-sm rounded-xl">
          <CardContent className="p-6">
            {/* Step 1 — Your Details */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="text-center mb-4">
                  <h2 className="text-xl font-bold text-[#0F172A]">Your Details</h2>
                  <p className="text-sm text-[#475569]">Tell us about yourself</p>
                </div>

                <div>
                  <Label htmlFor="fullName" className="text-sm font-medium text-[#0F172A]">Full Name</Label>
                  <div className="relative mt-1">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                    <Input
                      id="fullName"
                      placeholder="Rajesh Sharma"
                      value={formData.fullName}
                      onChange={(e) => updateField('fullName', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  {errors.fullName && <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>}
                </div>

                <div>
                  <Label htmlFor="email" className="text-sm font-medium text-[#0F172A]">Email Address</Label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="rajesh@example.com"
                      value={formData.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                </div>

                <div>
                  <Label htmlFor="password" className="text-sm font-medium text-[#0F172A]">Password</Label>
                  <div className="relative mt-1">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Min 8 characters"
                      value={formData.password}
                      onChange={(e) => updateField('password', e.target.value)}
                      className="pl-10 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#475569]"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {formData.password && (
                    <div className="mt-2">
                      <div className="h-1.5 bg-[#E2E8F0] rounded-full overflow-hidden">
                        <div className={`h-full ${strength.color} rounded-full transition-all duration-300`} style={{ width: strength.width }} />
                      </div>
                      <p className="text-xs text-[#475569] mt-1">{strength.label}</p>
                    </div>
                  )}
                  {errors.password && <p className="text-xs text-red-600 mt-1">{errors.password}</p>}
                </div>

                <div>
                  <Label htmlFor="confirmPassword" className="text-sm font-medium text-[#0F172A]">Confirm Password</Label>
                  <div className="relative mt-1">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="Re-enter password"
                      value={formData.confirmPassword}
                      onChange={(e) => updateField('confirmPassword', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  {errors.confirmPassword && <p className="text-xs text-red-600 mt-1">{errors.confirmPassword}</p>}
                </div>

                <Button onClick={handleNext} className="w-full bg-[#1A56DB] hover:bg-[#1245B4] text-white">
                  Continue <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            )}

            {/* Step 2 — Institute Details */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="text-center mb-4">
                  <h2 className="text-xl font-bold text-[#0F172A]">Institute Details</h2>
                  <p className="text-sm text-[#475569]">Tell us about your coaching institute</p>
                </div>

                <div>
                  <Label htmlFor="instituteName" className="text-sm font-medium text-[#0F172A]">Institute Name</Label>
                  <div className="relative mt-1">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                    <Input
                      id="instituteName"
                      placeholder="Sharma Coaching Centre"
                      value={formData.instituteName}
                      onChange={(e) => updateField('instituteName', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  {errors.instituteName && <p className="text-xs text-red-600 mt-1">{errors.instituteName}</p>}
                </div>

                <div>
                  <Label htmlFor="phone" className="text-sm font-medium text-[#0F172A]">Phone Number</Label>
                  <div className="relative mt-1">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                    <Input
                      id="phone"
                      placeholder="9876543210"
                      value={formData.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="address" className="text-sm font-medium text-[#0F172A]">Address</Label>
                  <div className="relative mt-1">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                    <Input
                      id="address"
                      placeholder="Street/Building"
                      value={formData.address}
                      onChange={(e) => updateField('address', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="city" className="text-sm font-medium text-[#0F172A]">City</Label>
                  <div className="relative mt-1">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                    <Input
                      id="city"
                      placeholder="Patna"
                      value={formData.city}
                      onChange={(e) => updateField('city', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  {errors.city && <p className="text-xs text-red-600 mt-1">{errors.city}</p>}
                </div>

                <div>
                  <Label className="text-sm font-medium text-[#0F172A]">State</Label>
                  <Select value={formData.state} onValueChange={(value) => updateField('state', value || '')}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Select state" />
                    </SelectTrigger>
                    <SelectContent>
                      {INDIAN_STATES.map((state) => (
                        <SelectItem key={state} value={state}>{state}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.state && <p className="text-xs text-red-600 mt-1">{errors.state}</p>}
                </div>

                <div>
                  <Label htmlFor="pincode" className="text-sm font-medium text-[#0F172A]">Pincode</Label>
                  <div className="relative mt-1">
                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
                    <Input
                      id="pincode"
                      placeholder="110001"
                      value={formData.pincode}
                      onChange={(e) => updateField('pincode', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(1)} className="flex-1">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back
                  </Button>
                  <Button onClick={handleNext} className="flex-1 bg-[#1A56DB] hover:bg-[#1245B4] text-white">
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3 — Confirm */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="text-center mb-4">
                  <h2 className="text-xl font-bold text-[#0F172A]">Confirm Details</h2>
                  <p className="text-sm text-[#475569]">Review your information</p>
                </div>

                <div className="bg-[#F8FAFC] rounded-lg p-4 space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-[#475569]">Name</span>
                    <span className="text-sm font-medium text-[#0F172A]">{formData.fullName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-[#475569]">Email</span>
                    <span className="text-sm font-medium text-[#0F172A]">{formData.email}</span>
                  </div>
                  <hr className="border-[#E2E8F0]" />
                  <div className="flex justify-between">
                    <span className="text-sm text-[#475569]">Institute</span>
                    <span className="text-sm font-medium text-[#0F172A]">{formData.instituteName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-[#475569]">Location</span>
                    <span className="text-sm font-medium text-[#0F172A]">{formData.city}, {formData.state}</span>
                  </div>
                </div>

                {generalError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
                    <p className="text-sm font-medium text-red-600">{generalError}</p>
                  </div>
                )}

                <div className="bg-[#FEF3C7] rounded-lg p-3 text-center">
                  <p className="text-sm font-medium text-[#D97706]">🎉 28-day free trial — no credit card needed</p>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" onClick={() => setStep(2)} className="flex-1">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="flex-1 bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold"
                  >
                    {loading ? 'Creating...' : 'Start My Free Trial'}
                  </Button>
                </div>

                <p className="text-xs text-center text-[#94A3B8]">
                  No credit card required. Cancel anytime.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Login link */}
        <p className="text-center text-sm text-[#475569] mt-4">
          Already have an account?{' '}
          <a href="/auth/login" className="text-[#1A56DB] font-medium hover:underline">
            Log in
          </a>
        </p>
      </div>
    </div>
  );
}
