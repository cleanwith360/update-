import React, { useState } from 'react';
import { useEffect } from 'react';
import BookingForm from './components/BookingForm';
import AdminDashboard from './components/AdminDashboard';
import IntegrationSetup from './components/IntegrationSetup';
import { supabase, type ConsultationRequest } from './lib/supabase';
import { initGA, trackFormSubmission, trackButtonClick, trackServiceSelection } from './lib/analytics';
import { 
  Home, 
  Droplets, 
  Sofa, 
  Package, 
  Phone, 
  Mail, 
  Clock, 
  Star,
  ArrowRight,
  Check,
  Menu,
  X,
  MessageCircle,
  Instagram
} from 'lucide-react';

function App() {
  const [currentView, setCurrentView] = useState('website'); // 'website', 'dashboard', 'integrations'
  const [activeService, setActiveService] = useState('');
  const [steps, setSteps] = useState(0);
  const [selectedFurniture, setSelectedFurniture] = useState('');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    service: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

  // Initialize Google Analytics on component mount
  useEffect(() => {
    initGA();
  }, []);

  // Admin access (in production, you'd want proper authentication)
  const isAdmin = window.location.search.includes('admin=true');

  if (isAdmin && currentView === 'dashboard') {
    return <AdminDashboard />;
  }

  if (isAdmin && currentView === 'integrations') {
    return <IntegrationSetup />;
  }

  const services = [
    {
      id: 'residential',
      title: 'Residential Cleaning',
      description: 'Complete home cleaning from top to bottom',
      icon: Home,
      color: 'bg-blue-50 hover:bg-blue-100'
    },
    {
      id: 'pressure',
      title: 'Pressure Washing',
      description: 'Patio & driveway deep cleaning',
      icon: Droplets,
      color: 'bg-cyan-50 hover:bg-cyan-100'
    },
    {
      id: 'upholstery',
      title: 'Carpet & Upholstery',
      description: 'Professional fabric restoration',
      icon: Sofa,
      color: 'bg-indigo-50 hover:bg-indigo-100'
    },
    {
      id: 'custom',
      title: 'Custom Packages',
      description: 'Airbnb turnovers & deep cleans',
      icon: Package,
      color: 'bg-purple-50 hover:bg-purple-100'
    }
  ];

  const furnitureTypes = [
    { id: 'armchair', name: 'Armchair', description: 'Single seat with arms', price: 45 },
    { id: 'loveseat', name: 'Loveseat', description: '2-seater sofa', price: 75 },
    { id: 'threeseat', name: '3-Seater', description: 'Standard family sofa', price: 95 },
    { id: 'fourseat', name: '4-Seater', description: 'Large family sofa', price: 225 },
    { id: 'lshaped', name: 'L-Shaped', description: 'Corner sectional sofa', price: 150 }
  ];

  const calculateStaircasePrice = (steps: number) => {
    return Math.max(0, steps * 2.5);
  };

  const resetBooking = () => {
    setSteps(0);
    setSelectedFurniture('');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitMessage('');
    
    // Track form submission attempt
    trackFormSubmission('consultation_request');

    // Validate form data
    if (!formData.name.trim() || !formData.email.trim() || !formData.service) {
      setSubmitMessage('Please fill in all required fields.');
      setIsSubmitting(false);
      return;
    }

    try {
      const consultationData: ConsultationRequest = {
        name: formData.name,
        email: formData.email,
        service: formData.service,
        message: formData.message
      };

      console.log('Submitting consultation request:', consultationData);
      const { error } = await supabase
        .from('consultation_requests')
        .insert([consultationData]);

      if (error) {
        console.error('Supabase error:', error);
        if (error.message.includes('relation') && error.message.includes('does not exist')) {
          setSubmitMessage('Database not set up. Please run the Supabase migration to create the consultation_requests table.');
        } else if (error.message.includes('Invalid API key') || error.message.includes('JWT')) {
          setSubmitMessage('Please connect to Supabase using the "Connect to Supabase" button in the top right.');
        } else {
          setSubmitMessage(`Database error: ${error.message}`);
        }
        throw error;
      }

      console.log('Consultation request submitted successfully');
      setSubmitMessage('Thank you! Your consultation request has been submitted successfully. We\'ll get back to you soon!');
      setFormData({
        name: '',
        email: '',
        service: '',
        message: ''
      });
    } catch (error) {
      console.error('Error submitting form:', error);
      if (!submitMessage) {
        setSubmitMessage('Sorry, there was an error submitting your request. Please try again or contact us directly.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                <Droplets className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-800">Clean with 360</span>
            </div>
            
            <div className="hidden md:flex items-center space-x-8">
              <a href="#services" className="text-gray-600 hover:text-blue-600 transition-colors">Services</a>
              <a href="#booking" className="text-gray-600 hover:text-blue-600 transition-colors">Book</a>
              <a href="#reviews" className="text-gray-600 hover:text-blue-600 transition-colors">Reviews</a>
              <a href="#contact" className="text-gray-600 hover:text-blue-600 transition-colors">Contact</a>
              {isAdmin && (
                <>
                  <button 
                    onClick={() => setCurrentView('dashboard')}
                    className="text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    Dashboard
                  </button>
                  <button 
                    onClick={() => setCurrentView('integrations')}
                    className="text-gray-600 hover:text-blue-600 transition-colors"
                  >
                    Integrations
                  </button>
                </>
              )}
              <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                Book Now
              </button>
            </div>

            <button 
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-200">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <a href="#services" className="block px-3 py-2 text-gray-600 hover:text-blue-600">Services</a>
              <a href="#booking" className="block px-3 py-2 text-gray-600 hover:text-blue-600">Book</a>
              <a href="#reviews" className="block px-3 py-2 text-gray-600 hover:text-blue-600">Reviews</a>
              <a href="#contact" className="block px-3 py-2 text-gray-600 hover:text-blue-600">Contact</a>
              <button className="w-full text-left px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
                Book Now
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-4">
              EXCEPTIONAL SUPPORT.
            </h1>
            <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
              ALWAYS AVAILABLE.
            </h2>
            <p className="text-xl text-gray-600 mt-6 max-w-2xl mx-auto">
              Professional customer support services that exceed expectations. From live chat to technical help desk, we're here 24/7 for your customers.
            </p>
          </div>
        </div>
      </section>

      {/* Customer Support Services Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Section Header with Animation */}
          <div className="text-center mb-16 opacity-0 animate-fade-in-up" style={{animationDelay: '0.1s', animationFillMode: 'forwards'}}>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
              Our <span className="bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">Support</span> Services
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              We believe exceptional customer support is the foundation of business success. Our comprehensive approach ensures 
              every customer interaction is seamless, professional, and exceeds expectations.
            </p>
          </div>

          {/* Customer Support Services Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {/* 24/7 Customer Support */}
            <div className="group opacity-0 animate-fade-in-up" style={{animationDelay: '0.2s', animationFillMode: 'forwards'}}>
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-8 rounded-2xl border border-blue-100 hover:border-blue-300 transition-all duration-500 hover:shadow-xl hover:-translate-y-2 h-full">
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Phone className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">24/7 Customer Support</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Round-the-clock customer assistance via phone, chat, and email. Our dedicated support agents 
                  ensure your customers' questions are answered promptly and professionally, any time of day.
                </p>
                <div className="space-y-2 text-sm text-gray-700">
                  <div className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    <span>Average 30-second response time</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    <span>Phone, chat, email, and social media</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    <span>Multilingual support team</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Chat Support */}
            <div className="group opacity-0 animate-fade-in-up" style={{animationDelay: '0.3s', animationFillMode: 'forwards'}}>
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-8 rounded-2xl border border-green-100 hover:border-green-300 transition-all duration-500 hover:shadow-xl hover:-translate-y-2 h-full">
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  <MessageCircle className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Live Chat Support</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Real-time chat support integrated seamlessly into your website. Instant responses to customer 
                  inquiries with intelligent routing and escalation capabilities.
                </p>
                <div className="space-y-2 text-sm text-gray-700">
                  <div className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    <span>Real-time messaging</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    <span>Smart routing & escalation</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    <span>Chat history & analytics</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Email Support Management */}
            <div className="group opacity-0 animate-fade-in-up" style={{animationDelay: '0.4s', animationFillMode: 'forwards'}}>
              <div className="bg-gradient-to-br from-cyan-50 to-blue-50 p-8 rounded-2xl border border-cyan-100 hover:border-cyan-300 transition-all duration-500 hover:shadow-xl hover:-translate-y-2 h-full">
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Mail className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Email Support Management</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Comprehensive email support management with automated responses, ticket tracking, and 
                  priority handling. Never miss an important customer inquiry again.
                </p>
                <div className="space-y-2 text-sm text-gray-700">
                  <div className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    <span>Automated ticket creation</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    <span>Priority-based routing</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    <span>Response time tracking</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Technical Help Desk */}
            <div className="group opacity-0 animate-fade-in-up" style={{animationDelay: '0.5s', animationFillMode: 'forwards'}}>
              <div className="bg-gradient-to-br from-purple-50 to-indigo-50 p-8 rounded-2xl border border-purple-100 hover:border-purple-300 transition-all duration-500 hover:shadow-xl hover:-translate-y-2 h-full">
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Star className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Technical Help Desk</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Specialized technical support for complex issues. Our expert technicians provide step-by-step 
                  guidance and remote assistance to resolve technical problems quickly.
                </p>
                <div className="space-y-2 text-sm text-gray-700">
                  <div className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    <span>Expert technical specialists</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    <span>Remote assistance tools</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    <span>Step-by-step guidance</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Customer Onboarding */}
            <div className="group opacity-0 animate-fade-in-up" style={{animationDelay: '0.6s', animationFillMode: 'forwards'}}>
              <div className="bg-gradient-to-br from-orange-50 to-red-50 p-8 rounded-2xl border border-orange-100 hover:border-orange-300 transition-all duration-500 hover:shadow-xl hover:-translate-y-2 h-full">
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Home className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Customer Onboarding</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Comprehensive onboarding support to help new customers get started quickly and successfully. 
                  Personalized guidance and training to maximize product adoption and satisfaction.
                </p>
                <div className="space-y-2 text-sm text-gray-700">
                  <div className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    <span>Personalized setup assistance</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    <span>Training and tutorials</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    <span>Success milestone tracking</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Support Analytics & Reporting */}
            <div className="group opacity-0 animate-fade-in-up" style={{animationDelay: '0.7s', animationFillMode: 'forwards'}}>
              <div className="bg-gradient-to-br from-yellow-50 to-amber-50 p-8 rounded-2xl border border-yellow-100 hover:border-yellow-300 transition-all duration-500 hover:shadow-xl hover:-translate-y-2 h-full">
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-r from-yellow-500 to-amber-500 rounded-xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  <ArrowRight className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Support Analytics & Reporting</h3>
                <p className="text-gray-600 mb-6 leading-relaxed">
                  Comprehensive analytics and reporting on support performance. Track metrics, identify trends, 
                  and optimize your customer support operations with detailed insights.
                </p>
                <div className="space-y-2 text-sm text-gray-700">
                  <div className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    <span>Real-time dashboards</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    <span>Performance metrics</span>
                  </div>
                  <div className="flex items-center">
                    <Check className="w-4 h-4 text-green-500 mr-2" />
                    <span>Custom reporting tools</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Support Excellence Banner */}
          <div className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-3xl p-8 md:p-12 text-white opacity-0 animate-fade-in-up" style={{animationDelay: '0.8s', animationFillMode: 'forwards'}}>
            <div className="text-center mb-8">
              <h3 className="text-3xl font-bold mb-4">Why Choose Our Customer Support?</h3>
              <p className="text-gray-300 text-lg max-w-3xl mx-auto">
                We don't just answer questions – we provide a complete support experience that builds customer loyalty
              </p>
            </div>
            
            <div className="grid md:grid-cols-4 gap-6">
              <div className="text-center group">
                <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <Clock className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-semibold mb-2">Instant Response</h4>
                <p className="text-gray-400 text-sm">Average 30-second response time</p>
              </div>
              
              <div className="text-center group">
                <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <Check className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-semibold mb-2">First-Call Resolution</h4>
                <p className="text-gray-400 text-sm">95% issues resolved on first contact</p>
              </div>
              
              <div className="text-center group">
                <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <Star className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-semibold mb-2">Expert Agents</h4>
                <p className="text-gray-400 text-sm">Certified support professionals</p>
              </div>
              
              <div className="text-center group">
                <div className="w-12 h-12 bg-cyan-500 rounded-lg flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
                  <Phone className="w-6 h-6 text-white" />
                </div>
                <h4 className="font-semibold mb-2">24/7 Support</h4>
                <p className="text-gray-400 text-sm">Round-the-clock availability</p>
              </div>
            </div>
          </div>

          {/* Call to Action */}
          <div className="text-center mt-16 opacity-0 animate-fade-in-up" style={{animationDelay: '0.9s', animationFillMode: 'forwards'}}>
            <h3 className="text-3xl font-bold text-gray-800 mb-4">Ready to Elevate Your Customer Support?</h3>
            <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
              Join hundreds of businesses who trust us to deliver exceptional customer support experiences
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button 
                className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-8 py-4 rounded-xl font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 flex items-center justify-center space-x-2"
                onClick={() => trackButtonClick('get_support_quote')}
              >
                <span>Get Your Free Consultation</span>
                <ArrowRight className="w-5 h-5" />
              </button>
              <button 
                className="border-2 border-gray-800 text-gray-800 px-8 py-4 rounded-xl font-semibold hover:bg-gray-800 hover:text-white transition-all duration-300 hover:shadow-lg hover:-translate-y-1 flex items-center justify-center space-x-2"
                onClick={() => trackButtonClick('call_now_support')}
              >
                <Phone className="w-5 h-5" />
                <span>Call Now: 07464249469</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Enhanced Booking Form */}
      <BookingForm />

      {/* Interactive Booking */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-cyan-600" id="booking">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-white mb-4">INTERACTIVE BOOKING</h2>
            <p className="text-xl text-blue-100">Select your service and get accurate pricing instantly</p>
          </div>

          <div className="flex flex-wrap justify-center gap-4 mb-12">
            <button
              onClick={() => {
                setActiveService('staircase');
                trackButtonClick('staircase_booking');
              }}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                activeService === 'staircase' 
                  ? 'bg-white text-blue-600 shadow-lg' 
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              Staircase Cleaning
            </button>
            <button
              onClick={() => {
                setActiveService('pressure');
                trackButtonClick('pressure_booking');
              }}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                activeService === 'pressure' 
                  ? 'bg-white text-blue-600 shadow-lg' 
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              Pressure Washing
            </button>
            <button
              onClick={() => {
                setActiveService('upholstery');
                trackButtonClick('upholstery_booking');
              }}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                activeService === 'upholstery' 
                  ? 'bg-white text-blue-600 shadow-lg' 
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              Upholstery Cleaning
            </button>
            <button
              onClick={() => {
                setActiveService('residential');
                trackButtonClick('residential_booking');
              }}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                activeService === 'residential' 
                  ? 'bg-white text-blue-600 shadow-lg' 
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              Residential Cleaning
            </button>
            <button
              onClick={() => {
                setActiveService('custom');
                trackButtonClick('custom_booking');
              }}
              className={`px-6 py-3 rounded-lg font-medium transition-all ${
                activeService === 'custom' 
                  ? 'bg-white text-blue-600 shadow-lg' 
                  : 'bg-white/20 text-white hover:bg-white/30'
              }`}
            >
              Custom Packages
            </button>
          </div>

          {!activeService && (
            <div className="text-center">
              <p className="text-white text-lg">Select a service above to start the interactive booking process</p>
            </div>
          )}

          {/* Staircase Cleaning */}
          {activeService === 'staircase' && (
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 max-w-4xl mx-auto">
              <h3 className="text-2xl font-bold text-white mb-6 text-center">Staircase Cleaning</h3>
              <p className="text-blue-100 text-center mb-8">Select the number of steps that need cleaning</p>
              
              <div className="text-center mb-8">
                <h4 className="text-lg font-medium text-white mb-4">How many steps need cleaning?</h4>
                <div className="text-6xl font-bold text-cyan-400 mb-4">{steps}</div>
                <div className="text-blue-100">Steps</div>
              </div>

              <div className="mb-8">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={steps}
                  onChange={(e) => setSteps(parseInt(e.target.value))}
                  className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-sm text-blue-100 mt-2">
                  <span>0</span>
                  <span>25</span>
                  <span>50</span>
                  <span>75</span>
                  <span>100</span>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3 mb-8">
                {[10, 15, 20, 25].map((stepCount) => (
                  <button
                    key={stepCount}
                    onClick={() => setSteps(stepCount)}
                    className="px-4 py-2 bg-white/20 text-white rounded-lg hover:bg-white/30 transition-colors"
                  >
                    {stepCount} steps
                  </button>
                ))}
              </div>

              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-4">
                  Estimated Price: £{calculateStaircasePrice(steps).toFixed(2)}
                </div>
                <button 
                  className="bg-cyan-400 text-blue-900 px-8 py-3 rounded-lg font-medium hover:bg-cyan-300 transition-colors"
                  disabled={steps === 0}
                  onClick={() => trackButtonClick('book_staircase_service')}
                >
                  Book This Service - £{calculateStaircasePrice(steps).toFixed(2)}
                </button>
              </div>
            </div>
          )}

          {/* Upholstery Cleaning */}
          {activeService === 'upholstery' && (
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 max-w-6xl mx-auto">
              <h3 className="text-2xl font-bold text-white mb-6 text-center">Select Your Furniture Type</h3>
              <p className="text-blue-100 text-center mb-8">Choose the type of furniture you need cleaned</p>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {furnitureTypes.map((furniture) => (
                  <div
                    key={furniture.id}
                    onClick={() => {
                      setSelectedFurniture(furniture.id);
                      trackServiceSelection(`upholstery_${furniture.name}`);
                    }}
                    className={`p-6 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedFurniture === furniture.id
                        ? 'border-cyan-400 bg-white/20'
                        : 'border-white/20 bg-white/10 hover:bg-white/15'
                    }`}
                  >
                    <h4 className="text-lg font-semibold text-white mb-1">{furniture.name}</h4>
                    <p className="text-blue-100 text-sm mb-3">{furniture.description}</p>
                    <div className="text-2xl font-bold text-cyan-400">£{furniture.price}</div>
                  </div>
                ))}
              </div>

              {selectedFurniture && (
                <div className="bg-white/10 rounded-xl p-6 max-w-md mx-auto">
                  <h4 className="text-lg font-semibold text-white mb-4">Service Details</h4>
                  <div className="text-3xl font-bold text-cyan-400 mb-2">
                    £{furnitureTypes.find(f => f.id === selectedFurniture)?.price}
                  </div>
                  <p className="text-blue-100 mb-4">
                    {furnitureTypes.find(f => f.id === selectedFurniture)?.name} cleaning
                  </p>
                  <div className="flex gap-3">
                    <button 
                      onClick={resetBooking}
                      className="flex-1 bg-white/20 text-white px-4 py-2 rounded-lg hover:bg-white/30 transition-colors"
                    >
                      Reset
                    </button>
                    <button 
                      className="flex-1 bg-cyan-400 text-blue-900 px-4 py-2 rounded-lg font-medium hover:bg-cyan-300 transition-colors"
                      onClick={() => trackButtonClick('book_upholstery_service')}
                    >
                      Book This Service
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Pressure Washing */}
          {activeService === 'pressure' && (
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 max-w-4xl mx-auto text-center">
              <h3 className="text-2xl font-bold text-white mb-6">Pressure Washing Service</h3>
              <p className="text-blue-100 mb-8">Professional pressure washing for patios, driveways, and outdoor spaces</p>
              
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div className="bg-white/10 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-white mb-2">Small Areas</h4>
                  <p className="text-blue-100 text-sm mb-4">Up to 50 sq meters</p>
                  <div className="text-2xl font-bold text-cyan-400">£80</div>
                </div>
                <div className="bg-white/10 rounded-xl p-6">
                  <h4 className="text-lg font-semibold text-white mb-2">Large Areas</h4>
                  <p className="text-blue-100 text-sm mb-4">Over 50 sq meters</p>
                  <div className="text-2xl font-bold text-cyan-400">£120</div>
                </div>
              </div>

              <button 
                className="bg-cyan-400 text-blue-900 px-8 py-3 rounded-lg font-medium hover:bg-cyan-300 transition-colors"
                onClick={() => trackButtonClick('get_pressure_quote')}
              >
                Get Custom Quote
              </button>
            </div>
          )}

          {/* Residential Cleaning */}
          {activeService === 'residential' && (
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 max-w-6xl mx-auto">
              <h3 className="text-2xl font-bold text-white mb-6 text-center">Residential Cleaning Packages</h3>
              <p className="text-blue-100 text-center mb-8">Choose the perfect cleaning package for your home</p>
              
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                <div className="bg-white/10 rounded-xl p-6 border-2 border-white/20 hover:border-cyan-400 hover:bg-white/15 transition-all cursor-pointer">
                  <h4 className="text-lg font-semibold text-white mb-2">Basic Clean</h4>
                  <p className="text-blue-100 text-sm mb-4">Essential cleaning for 1-2 bedroom homes</p>
                  <div className="text-2xl font-bold text-cyan-400 mb-4">£60</div>
                  <ul className="text-sm text-blue-100 space-y-1">
                    <li>• Dusting all surfaces</li>
                    <li>• Vacuuming carpets</li>
                    <li>• Kitchen & bathroom clean</li>
                    <li>• Trash removal</li>
                  </ul>
                </div>

                <div className="bg-white/10 rounded-xl p-6 border-2 border-cyan-400 bg-white/20 relative">
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-cyan-400 text-blue-900 px-3 py-1 rounded-full text-xs font-semibold">
                    POPULAR
                  </div>
                  <h4 className="text-lg font-semibold text-white mb-2">Deep Clean</h4>
                  <p className="text-blue-100 text-sm mb-4">Comprehensive cleaning for 2-4 bedroom homes</p>
                  <div className="text-2xl font-bold text-cyan-400 mb-4">£120</div>
                  <ul className="text-sm text-blue-100 space-y-1">
                    <li>• Everything in Basic Clean</li>
                    <li>• Inside oven & fridge</li>
                    <li>• Window cleaning (inside)</li>
                    <li>• Detailed bathroom scrub</li>
                    <li>• Baseboards & light fixtures</li>
                  </ul>
                </div>

                <div className="bg-white/10 rounded-xl p-6 border-2 border-white/20 hover:border-cyan-400 hover:bg-white/15 transition-all cursor-pointer">
                  <h4 className="text-lg font-semibold text-white mb-2">Premium Clean</h4>
                  <p className="text-blue-100 text-sm mb-4">Luxury cleaning for large homes & offices</p>
                  <div className="text-2xl font-bold text-cyan-400 mb-4">£200</div>
                  <ul className="text-sm text-blue-100 space-y-1">
                    <li>• Everything in Deep Clean</li>
                    <li>• Carpet deep cleaning</li>
                    <li>• Window cleaning (outside)</li>
                    <li>• Garage & basement</li>
                    <li>• Post-clean inspection</li>
                  </ul>
                </div>
              </div>

              <div className="text-center">
                <button 
                  className="bg-cyan-400 text-blue-900 px-8 py-3 rounded-lg font-medium hover:bg-cyan-300 transition-colors mr-4"
                  onClick={() => trackButtonClick('book_residential_service')}
                >
                  Book Residential Cleaning
                </button>
                <button 
                  className="bg-white/20 text-white px-8 py-3 rounded-lg font-medium hover:bg-white/30 transition-colors"
                  onClick={() => trackButtonClick('get_residential_quote')}
                >
                  Get Custom Quote
                </button>
              </div>
            </div>
          )}

          {/* Custom Packages */}
          {activeService === 'custom' && (
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 max-w-6xl mx-auto">
              <h3 className="text-2xl font-bold text-white mb-6 text-center">Custom Cleaning Packages</h3>
              <p className="text-blue-100 text-center mb-8">Tailored solutions for your specific needs</p>
              
              <div className="grid md:grid-cols-2 gap-8 mb-8">
                <div className="bg-white/10 rounded-xl p-6">
                  <h4 className="text-xl font-semibold text-white mb-4">Airbnb Turnovers</h4>
                  <p className="text-blue-100 mb-4">Fast, thorough cleaning between guests</p>
                  <div className="text-2xl font-bold text-cyan-400 mb-4">From £45</div>
                  <ul className="text-sm text-blue-100 space-y-2 mb-6">
                    <li>• Complete sanitization</li>
                    <li>• Fresh linen service</li>
                    <li>• Restocking amenities</li>
                    <li>• Same-day turnaround</li>
                    <li>• Quality inspection</li>
                  </ul>
                  <button 
                    className="w-full bg-cyan-400 text-blue-900 py-2 rounded-lg font-medium hover:bg-cyan-300 transition-colors"
                    onClick={() => trackButtonClick('book_airbnb_service')}
                  >
                    Book Airbnb Service
                  </button>
                </div>

                <div className="bg-white/10 rounded-xl p-6">
                  <h4 className="text-xl font-semibold text-white mb-4">Office Cleaning</h4>
                  <p className="text-blue-100 mb-4">Professional workspace maintenance</p>
                  <div className="text-2xl font-bold text-cyan-400 mb-4">From £80</div>
                  <ul className="text-sm text-blue-100 space-y-2 mb-6">
                    <li>• Desk & workstation cleaning</li>
                    <li>• Kitchen & break room</li>
                    <li>• Restroom sanitization</li>
                    <li>• Floor care & vacuuming</li>
                    <li>• Flexible scheduling</li>
                  </ul>
                  <button 
                    className="w-full bg-cyan-400 text-blue-900 py-2 rounded-lg font-medium hover:bg-cyan-300 transition-colors"
                    onClick={() => trackButtonClick('book_office_service')}
                  >
                    Book Office Cleaning
                  </button>
                </div>
              </div>

              <div className="bg-white/10 rounded-xl p-6 mb-6">
                <h4 className="text-xl font-semibold text-white mb-4 text-center">Build Your Custom Package</h4>
                <div className="grid md:grid-cols-3 gap-4 mb-6">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-cyan-400 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-blue-900 font-bold text-lg">1</span>
                    </div>
                    <h5 className="font-semibold text-white mb-2">Choose Services</h5>
                    <p className="text-blue-100 text-sm">Select from our range of cleaning options</p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-cyan-400 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-blue-900 font-bold text-lg">2</span>
                    </div>
                    <h5 className="font-semibold text-white mb-2">Set Schedule</h5>
                    <p className="text-blue-100 text-sm">Weekly, bi-weekly, or one-time cleaning</p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-cyan-400 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-blue-900 font-bold text-lg">3</span>
                    </div>
                    <h5 className="font-semibold text-white mb-2">Get Quote</h5>
                    <p className="text-blue-100 text-sm">Receive personalized pricing instantly</p>
                  </div>
                </div>
                <div className="text-center">
                  <button 
                    className="bg-gradient-to-r from-cyan-400 to-blue-400 text-blue-900 px-8 py-3 rounded-lg font-semibold hover:from-cyan-300 hover:to-blue-300 transition-all"
                    onClick={() => trackButtonClick('build_custom_package')}
                  >
                    Build Custom Package
                  </button>
                </div>
              </div>

              <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 rounded-xl p-6 border border-cyan-400/30">
                <div className="text-center">
                  <h5 className="text-lg font-semibold text-white mb-2">Need Something Specific?</h5>
                  <p className="text-blue-100 mb-4">
                    We create custom solutions for move-in/move-out cleaning, post-construction cleanup, 
                    event preparation, and any unique cleaning challenges you have.
                  </p>
                  <button 
                    className="bg-white text-blue-600 px-6 py-2 rounded-lg font-medium hover:bg-gray-100 transition-colors"
                    onClick={() => trackButtonClick('contact_custom_needs')}
                  >
                    Contact Us for Custom Solutions
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Reviews Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50" id="reviews">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">What Our Customers Say</h2>
            <p className="text-xl text-gray-600">Trusted by hundreds of satisfied customers</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[1, 2, 3].map((review) => (
              <div key={review} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <div className="flex items-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>
                <p className="text-gray-600 mb-4">
                  "Exceptional service! The team was professional, punctual, and left our home spotless. Highly recommend Clean with 360!"
                </p>
                <div className="text-sm text-gray-500">
                  - Sarah M., London
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white" id="contact">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">Get In Touch</h2>
            <p className="text-xl text-gray-600">Ready to book or have questions? We're here to help!</p>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <h3 className="text-2xl font-semibold text-gray-800 mb-6">Contact Information</h3>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Phone className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">Phone</p>
                    <p className="text-gray-600">07464249469</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <MessageCircle className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">WhatsApp</p>
                    <p className="text-gray-600">07464249469</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Mail className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">Email</p>
                    <p className="text-gray-600">cleanwith360@gmail.com</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center">
                    <Instagram className="w-5 h-5 text-pink-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">Instagram</p>
                    <p className="text-gray-600">@cleanwith.360</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-bold text-gray-600">TT</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">TikTok</p>
                    <p className="text-gray-600">@cleanwith360</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Clock className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">Hours</p>
                    <p className="text-gray-600">Mon-Fri: 8AM-6PM, Sat: 9AM-4PM</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 p-8 rounded-xl">
              <h3 className="text-2xl font-semibold text-gray-800 mb-6">Quick Quote</h3>
              <form className="space-y-4" onSubmit={handleFormSubmit}>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="your@email.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Service</label>
                  <select 
                    name="service"
                    value={formData.service}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option>Select a service</option>
                    <option>Residential Cleaning</option>
                    <option>Pressure Washing</option>
                    <option>Carpet & Upholstery</option>
                    <option>Custom Package</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Message</label>
                  <textarea
                    rows={4}
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Tell us about your cleaning needs..."
                  />
                </div>
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Submitting...' : 'Get Quote'}
                </button>
                {submitMessage && (
                  <div className={`p-4 rounded-lg text-sm ${
                    submitMessage.includes('Thank you') 
                      ? 'bg-green-100 text-green-800 border border-green-200' 
                      : 'bg-red-100 text-red-800 border border-red-200'
                  }`}>
                    {submitMessage}
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
              <Droplets className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold">Clean with 360</span>
          </div>
          <p className="text-gray-400 mb-4">Professional cleaning services you can trust</p>
          <p className="text-gray-500 text-sm">
            © 2024 Clean with 360. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;