import React, { useState, useRef, useEffect } from 'react';
import { supabase, type ConsultationRequest } from '../lib/supabase';
import { trackFormSubmission } from '../lib/analytics';
import { 
  Calendar, 
  Clock, 
  User, 
  Mail, 
  Phone, 
  MessageSquare, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  MapPin
} from 'lucide-react';

// Form validation types
interface FormData {
  name: string;
  email: string;
  phone: string;
  service: string;
  address: string;
  preferredDate: string;
  preferredTime: string;
  message: string;
}

interface FormErrors {
  [key: string]: string;
}

interface FormState {
  data: FormData;
  errors: FormErrors;
  isSubmitting: boolean;
  submitStatus: 'idle' | 'success' | 'error';
  submitMessage: string;
}

// Service options with pricing
const serviceOptions = [
  { value: '', label: 'Select a service', disabled: true },
  { value: 'basic-clean', label: 'Basic Clean - £60', price: 60 },
  { value: 'deep-clean', label: 'Deep Clean - £120', price: 120 },
  { value: 'premium-clean', label: 'Premium Clean - £200', price: 200 },
  { value: 'airbnb-turnover', label: 'Airbnb Turnover - From £45', price: 45 },
  { value: 'office-cleaning', label: 'Office Cleaning - From £80', price: 80 },
  { value: 'custom-package', label: 'Custom Package - Quote Required', price: 0 }
];

// Time slot options
const timeSlots = [
  { value: '', label: 'Select preferred time', disabled: true },
  { value: '08:00', label: '8:00 AM' },
  { value: '09:00', label: '9:00 AM' },
  { value: '10:00', label: '10:00 AM' },
  { value: '11:00', label: '11:00 AM' },
  { value: '12:00', label: '12:00 PM' },
  { value: '13:00', label: '1:00 PM' },
  { value: '14:00', label: '2:00 PM' },
  { value: '15:00', label: '3:00 PM' },
  { value: '16:00', label: '4:00 PM' },
  { value: '17:00', label: '5:00 PM' }
];

export default function BookingForm() {
  // Form state management
  const [formState, setFormState] = useState<FormState>({
    data: {
      name: '',
      email: '',
      phone: '',
      service: '',
      address: '',
      preferredDate: '',
      preferredTime: '',
      message: ''
    },
    errors: {},
    isSubmitting: false,
    submitStatus: 'idle',
    submitMessage: ''
  });

  // Refs for accessibility
  const formRef = useRef<HTMLFormElement>(null);
  const firstErrorRef = useRef<HTMLInputElement>(null);
  const submitButtonRef = useRef<HTMLButtonElement>(null);

  // Auto-focus first error field when validation fails
  useEffect(() => {
    if (Object.keys(formState.errors).length > 0 && firstErrorRef.current) {
      firstErrorRef.current.focus();
    }
  }, [formState.errors]);

  // Form validation function
  const validateForm = (data: FormData): FormErrors => {
    const errors: FormErrors = {};

    // Name validation
    if (!data.name.trim()) {
      errors.name = 'Full name is required';
    } else if (data.name.trim().length < 2) {
      errors.name = 'Name must be at least 2 characters';
    } else if (!/^[a-zA-Z\s'-]+$/.test(data.name.trim())) {
      errors.name = 'Name can only contain letters, spaces, hyphens, and apostrophes';
    }

    // Email validation
    if (!data.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      errors.email = 'Please enter a valid email address';
    }

    // Phone validation (UK format)
    if (!data.phone.trim()) {
      errors.phone = 'Phone number is required';
    } else if (!/^(\+44|0)[1-9]\d{8,9}$/.test(data.phone.replace(/\s/g, ''))) {
      errors.phone = 'Please enter a valid UK phone number';
    }

    // Service validation
    if (!data.service) {
      errors.service = 'Please select a service';
    }

    // Address validation
    if (!data.address.trim()) {
      errors.address = 'Service address is required';
    } else if (data.address.trim().length < 10) {
      errors.address = 'Please provide a complete address';
    }

    // Date validation
    if (!data.preferredDate) {
      errors.preferredDate = 'Please select a preferred date';
    } else {
      const selectedDate = new Date(data.preferredDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (selectedDate < today) {
        errors.preferredDate = 'Please select a future date';
      }
    }

    // Time validation
    if (!data.preferredTime) {
      errors.preferredTime = 'Please select a preferred time';
    }

    return errors;
  };

  // Handle input changes with real-time validation
  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormState(prev => ({
      ...prev,
      data: { ...prev.data, [field]: value },
      errors: { ...prev.errors, [field]: '' }, // Clear error when user starts typing
      submitStatus: 'idle' // Reset submit status
    }));
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    const errors = validateForm(formState.data);
    
    if (Object.keys(errors).length > 0) {
      setFormState(prev => ({
        ...prev,
        errors,
        submitStatus: 'error',
        submitMessage: 'Please correct the errors below and try again.'
      }));
      
      // Focus first error field
      const firstErrorField = Object.keys(errors)[0];
      const errorElement = formRef.current?.querySelector(`[name="${firstErrorField}"]`) as HTMLInputElement;
      if (errorElement) {
        errorElement.focus();
        firstErrorRef.current = errorElement;
      }
      
      return;
    }

    // Set loading state
    setFormState(prev => ({
      ...prev,
      isSubmitting: true,
      errors: {},
      submitStatus: 'idle',
      submitMessage: ''
    }));

    try {
      // Prepare data for Supabase
      const consultationData: Omit<ConsultationRequest, 'id' | 'created_at'> = {
        name: formState.data.name.trim(),
        email: formState.data.email.trim().toLowerCase(),
        service: formState.data.service,
        message: `Phone: ${formState.data.phone}
Address: ${formState.data.address}
Preferred Date: ${formState.data.preferredDate}
Preferred Time: ${formState.data.preferredTime}
Additional Message: ${formState.data.message || 'None'}`
      };

      // Submit to Supabase
      const { error } = await supabase
        .from('consultation_requests')
        .insert([consultationData]);

      if (error) {
        throw error;
      }

      // Track successful submission
      trackFormSubmission('booking-form');

      // Success state
      setFormState(prev => ({
        ...prev,
        isSubmitting: false,
        submitStatus: 'success',
        submitMessage: 'Thank you! Your booking request has been submitted successfully. We\'ll contact you within 24 hours to confirm your appointment.'
      }));

      // Reset form after success
      setTimeout(() => {
        setFormState(prev => ({
          ...prev,
          data: {
            name: '',
            email: '',
            phone: '',
            service: '',
            address: '',
            preferredDate: '',
            preferredTime: '',
            message: ''
          },
          submitStatus: 'idle',
          submitMessage: ''
        }));
      }, 5000);

    } catch (error) {
      console.error('Form submission error:', error);
      
      setFormState(prev => ({
        ...prev,
        isSubmitting: false,
        submitStatus: 'error',
        submitMessage: 'Sorry, there was an error submitting your request. Please try again or contact us directly.'
      }));
    }
  };

  // Get minimum date (tomorrow)
  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  // Format phone number as user types
  const formatPhoneNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.startsWith('44')) {
      return `+44 ${cleaned.slice(2, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8)}`.trim();
    } else if (cleaned.startsWith('0')) {
      return `${cleaned.slice(0, 5)} ${cleaned.slice(5, 8)} ${cleaned.slice(8)}`.trim();
    }
    return value;
  };

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-blue-50 to-cyan-50">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
            Book Your Cleaning Service
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Schedule your professional cleaning service with our easy booking form. 
            We'll confirm your appointment within 24 hours.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
          {/* Success/Error Messages */}
          {formState.submitStatus !== 'idle' && (
            <div 
              className={`mb-8 p-4 rounded-lg flex items-start space-x-3 ${
                formState.submitStatus === 'success' 
                  ? 'bg-green-50 border border-green-200' 
                  : 'bg-red-50 border border-red-200'
              }`}
              role="alert"
              aria-live="polite"
            >
              {formState.submitStatus === 'success' ? (
                <CheckCircle className="w-5 h-5 text-green-600 mt-0.5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
              )}
              <p className={`text-sm ${
                formState.submitStatus === 'success' ? 'text-green-800' : 'text-red-800'
              }`}>
                {formState.submitMessage}
              </p>
            </div>
          )}

          <form 
            ref={formRef}
            onSubmit={handleSubmit}
            className="space-y-6"
            noValidate
            aria-label="Booking form"
          >
            {/* Personal Information Section */}
            <fieldset className="space-y-6">
              <legend className="text-xl font-semibold text-gray-800 mb-4">
                Personal Information
              </legend>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Name Field */}
                <div>
                  <label 
                    htmlFor="name" 
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formState.data.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                        formState.errors.name 
                          ? 'border-red-300 bg-red-50' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                      placeholder="Enter your full name"
                      aria-invalid={!!formState.errors.name}
                      aria-describedby={formState.errors.name ? 'name-error' : undefined}
                      autoComplete="name"
                      required
                    />
                  </div>
                  {formState.errors.name && (
                    <p id="name-error" className="mt-1 text-sm text-red-600" role="alert">
                      {formState.errors.name}
                    </p>
                  )}
                </div>

                {/* Email Field */}
                <div>
                  <label 
                    htmlFor="email" 
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Email Address *
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={formState.data.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                        formState.errors.email 
                          ? 'border-red-300 bg-red-50' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                      placeholder="your.email@example.com"
                      aria-invalid={!!formState.errors.email}
                      aria-describedby={formState.errors.email ? 'email-error' : undefined}
                      autoComplete="email"
                      required
                    />
                  </div>
                  {formState.errors.email && (
                    <p id="email-error" className="mt-1 text-sm text-red-600" role="alert">
                      {formState.errors.email}
                    </p>
                  )}
                </div>
              </div>

              {/* Phone and Service Row */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Phone Field */}
                <div>
                  <label 
                    htmlFor="phone" 
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Phone Number *
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={formState.data.phone}
                      onChange={(e) => handleInputChange('phone', formatPhoneNumber(e.target.value))}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                        formState.errors.phone 
                          ? 'border-red-300 bg-red-50' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                      placeholder="07123 456 789"
                      aria-invalid={!!formState.errors.phone}
                      aria-describedby={formState.errors.phone ? 'phone-error' : undefined}
                      autoComplete="tel"
                      required
                    />
                  </div>
                  {formState.errors.phone && (
                    <p id="phone-error" className="mt-1 text-sm text-red-600" role="alert">
                      {formState.errors.phone}
                    </p>
                  )}
                </div>

                {/* Service Selection */}
                <div>
                  <label 
                    htmlFor="service" 
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Service Required *
                  </label>
                  <select
                    id="service"
                    name="service"
                    value={formState.data.service}
                    onChange={(e) => handleInputChange('service', e.target.value)}
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                      formState.errors.service 
                        ? 'border-red-300 bg-red-50' 
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    aria-invalid={!!formState.errors.service}
                    aria-describedby={formState.errors.service ? 'service-error' : undefined}
                    required
                  >
                    {serviceOptions.map((option) => (
                      <option 
                        key={option.value} 
                        value={option.value}
                        disabled={option.disabled}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {formState.errors.service && (
                    <p id="service-error" className="mt-1 text-sm text-red-600" role="alert">
                      {formState.errors.service}
                    </p>
                  )}
                </div>
              </div>
            </fieldset>

            {/* Service Details Section */}
            <fieldset className="space-y-6">
              <legend className="text-xl font-semibold text-gray-800 mb-4">
                Service Details
              </legend>

              {/* Address Field */}
              <div>
                <label 
                  htmlFor="address" 
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Service Address *
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <textarea
                    id="address"
                    name="address"
                    value={formState.data.address}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    rows={3}
                    className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors resize-vertical ${
                      formState.errors.address 
                        ? 'border-red-300 bg-red-50' 
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    placeholder="Enter the full address where cleaning service is required"
                    aria-invalid={!!formState.errors.address}
                    aria-describedby={formState.errors.address ? 'address-error' : undefined}
                    autoComplete="street-address"
                    required
                  />
                </div>
                {formState.errors.address && (
                  <p id="address-error" className="mt-1 text-sm text-red-600" role="alert">
                    {formState.errors.address}
                  </p>
                )}
              </div>

              {/* Date and Time Row */}
              <div className="grid md:grid-cols-2 gap-6">
                {/* Preferred Date */}
                <div>
                  <label 
                    htmlFor="preferredDate" 
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Preferred Date *
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="date"
                      id="preferredDate"
                      name="preferredDate"
                      value={formState.data.preferredDate}
                      onChange={(e) => handleInputChange('preferredDate', e.target.value)}
                      min={getMinDate()}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                        formState.errors.preferredDate 
                          ? 'border-red-300 bg-red-50' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                      aria-invalid={!!formState.errors.preferredDate}
                      aria-describedby={formState.errors.preferredDate ? 'date-error' : undefined}
                      required
                    />
                  </div>
                  {formState.errors.preferredDate && (
                    <p id="date-error" className="mt-1 text-sm text-red-600" role="alert">
                      {formState.errors.preferredDate}
                    </p>
                  )}
                </div>

                {/* Preferred Time */}
                <div>
                  <label 
                    htmlFor="preferredTime" 
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Preferred Time *
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <select
                      id="preferredTime"
                      name="preferredTime"
                      value={formState.data.preferredTime}
                      onChange={(e) => handleInputChange('preferredTime', e.target.value)}
                      className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                        formState.errors.preferredTime 
                          ? 'border-red-300 bg-red-50' 
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                      aria-invalid={!!formState.errors.preferredTime}
                      aria-describedby={formState.errors.preferredTime ? 'time-error' : undefined}
                      required
                    >
                      {timeSlots.map((slot) => (
                        <option 
                          key={slot.value} 
                          value={slot.value}
                          disabled={slot.disabled}
                        >
                          {slot.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  {formState.errors.preferredTime && (
                    <p id="time-error" className="mt-1 text-sm text-red-600" role="alert">
                      {formState.errors.preferredTime}
                    </p>
                  )}
                </div>
              </div>

              {/* Additional Message */}
              <div>
                <label 
                  htmlFor="message" 
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Additional Requirements (Optional)
                </label>
                <div className="relative">
                  <MessageSquare className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <textarea
                    id="message"
                    name="message"
                    value={formState.data.message}
                    onChange={(e) => handleInputChange('message', e.target.value)}
                    rows={4}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors hover:border-gray-400 resize-vertical"
                    placeholder="Any specific requirements, access instructions, or additional information..."
                    maxLength={500}
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  {formState.data.message.length}/500 characters
                </p>
              </div>
            </fieldset>

            {/* Submit Button */}
            <div className="pt-6">
              <button
                ref={submitButtonRef}
                type="submit"
                disabled={formState.isSubmitting}
                className={`w-full py-4 px-6 rounded-lg font-semibold text-white transition-all duration-200 flex items-center justify-center space-x-2 ${
                  formState.isSubmitting
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 transform hover:scale-[1.02] active:scale-[0.98]'
                }`}
                aria-describedby="submit-help"
              >
                {formState.isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Submitting Request...</span>
                  </>
                ) : (
                  <>
                    <Calendar className="w-5 h-5" />
                    <span>Book My Cleaning Service</span>
                  </>
                )}
              </button>
              <p id="submit-help" className="mt-2 text-sm text-gray-600 text-center">
                We'll confirm your booking within 24 hours
              </p>
            </div>
          </form>

          {/* Contact Information */}
          <div className="mt-8 pt-8 border-t border-gray-200">
            <div className="text-center">
              <p className="text-sm text-gray-600 mb-2">
                Need immediate assistance? Call us directly:
              </p>
              <a 
                href="tel:+441234567890" 
                className="text-blue-600 hover:text-blue-700 font-semibold text-lg"
                aria-label="Call us at 01234 567 890"
              >
                01234 567 890
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}