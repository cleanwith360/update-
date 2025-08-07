import React, { useState, useEffect } from 'react';
import { supabase, type ConsultationRequest, type QuickQuote } from '../lib/supabase';
import { 
  Users, 
  Mail, 
  Phone, 
  Calendar, 
  TrendingUp, 
  Download,
  Filter,
  Search,
  Eye,
  Trash2
} from 'lucide-react';

interface DashboardStats {
  totalRequests: number;
  todayRequests: number;
  weekRequests: number;
  popularService: string;
}

interface QuickQuoteStats {
  totalQuotes: number;
  todayQuotes: number;
  averageQuoteValue: number;
  popularService: string;
}

export default function AdminDashboard() {
  const [requests, setRequests] = useState<ConsultationRequest[]>([]);
  const [quickQuotes, setQuickQuotes] = useState<QuickQuote[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalRequests: 0,
    todayRequests: 0,
    weekRequests: 0,
    popularService: ''
  });
  const [quoteStats, setQuoteStats] = useState<QuickQuoteStats>({
    totalQuotes: 0,
    todayQuotes: 0,
    averageQuoteValue: 0,
    popularService: ''
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<ConsultationRequest | null>(null);
  const [activeTab, setActiveTab] = useState<'consultations' | 'quotes'>('consultations');

  useEffect(() => {
    fetchRequests();
    fetchQuickQuotes();
    calculateStats();
    calculateQuoteStats();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data, error } = await supabase
        .from('consultation_requests')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setRequests(data || []);
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchQuickQuotes = async () => {
    try {
      const { data, error } = await supabase
        .from('quick_quotes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setQuickQuotes(data || []);
    } catch (error) {
      console.error('Error fetching quick quotes:', error);
    }
  };

  const calculateStats = async () => {
    try {
      // Total requests
      const { count: total } = await supabase
        .from('consultation_requests')
        .select('*', { count: 'exact', head: true });

      // Today's requests
      const today = new Date().toISOString().split('T')[0];
      const { count: todayCount } = await supabase
        .from('consultation_requests')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', today);

      // This week's requests
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const { count: weekCount } = await supabase
        .from('consultation_requests')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', weekAgo.toISOString());

      // Most popular service
      const { data: services } = await supabase
        .from('consultation_requests')
        .select('service');

      const serviceCounts = services?.reduce((acc: any, curr) => {
        acc[curr.service] = (acc[curr.service] || 0) + 1;
        return acc;
      }, {});

      const popularService = serviceCounts ? 
        Object.keys(serviceCounts).reduce((a, b) => 
          serviceCounts[a] > serviceCounts[b] ? a : b
        ) : '';

      setStats({
        totalRequests: total || 0,
        todayRequests: todayCount || 0,
        weekRequests: weekCount || 0,
        popularService
      });
    } catch (error) {
      console.error('Error calculating stats:', error);
    }
  };

  const calculateQuoteStats = async () => {
    try {
      // Total quotes
      const { count: total } = await supabase
        .from('quick_quotes')
        .select('*', { count: 'exact', head: true });

      // Today's quotes
      const today = new Date().toISOString().split('T')[0];
      const { count: todayCount } = await supabase
        .from('quick_quotes')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', today);

      // Average quote value
      const { data: quoteValues } = await supabase
        .from('quick_quotes')
        .select('estimated_price');

      const averageValue = quoteValues?.length ? 
        Math.round(quoteValues.reduce((sum, quote) => sum + quote.estimated_price, 0) / quoteValues.length) : 0;

      // Most popular service
      const { data: services } = await supabase
        .from('quick_quotes')
        .select('service');

      const serviceCounts = services?.reduce((acc: any, curr) => {
        acc[curr.service] = (acc[curr.service] || 0) + 1;
        return acc;
      }, {});

      const popularService = serviceCounts ? 
        Object.keys(serviceCounts).reduce((a, b) => 
          serviceCounts[a] > serviceCounts[b] ? a : b
        ) : '';

      setQuoteStats({
        totalQuotes: total || 0,
        todayQuotes: todayCount || 0,
        averageQuoteValue: averageValue,
        popularService
      });
    } catch (error) {
      console.error('Error calculating quote stats:', error);
    }
  };

  const exportToCSV = () => {
    if (activeTab === 'consultations') {
      const headers = ['Name', 'Email', 'Service', 'Message', 'Date'];
      const csvContent = [
        headers.join(','),
        ...requests.map(req => [
          req.name,
          req.email,
          req.service,
          req.message?.replace(/,/g, ';') || '',
          new Date(req.created_at || '').toLocaleDateString()
        ].join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `consultation-requests-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
    } else {
      const headers = ['Name', 'Email', 'Phone', 'Service', 'Property Size', 'Frequency', 'Estimated Price', 'Date'];
      const csvContent = [
        headers.join(','),
        ...quickQuotes.map(quote => [
          quote.name,
          quote.email,
          quote.phone,
          quote.service,
          quote.property_size,
          quote.frequency,
          `£${quote.estimated_price}`,
          new Date(quote.created_at || '').toLocaleDateString()
        ].join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `quick-quotes-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
    }
  };

  const filteredData = activeTab === 'consultations' 
    ? requests.filter(req => {
        const matchesSearch = req.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             req.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesService = !serviceFilter || req.service === serviceFilter;
        return matchesSearch && matchesService;
      })
    : quickQuotes.filter(quote => {
        const matchesSearch = quote.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             quote.email.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesService = !serviceFilter || quote.service === serviceFilter;
        return matchesSearch && matchesService;
      });

  const allServices = activeTab === 'consultations' 
    ? [...new Set(requests.map(req => req.service))]
    : [...new Set(quickQuotes.map(quote => quote.service))];

  const filteredRequests = requests.filter(req => {
    const matchesSearch = req.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         req.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesService = !serviceFilter || req.service === serviceFilter;
    return matchesSearch && matchesService;
  });

  const services = [...new Set(requests.map(req => req.service))];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Lead Capture Dashboard</h1>
          <p className="text-gray-600">Monitor and manage consultation requests</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Consultation Requests</p>
                <p className="text-2xl font-bold text-gray-800">{stats.totalRequests}</p>
              </div>
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Quick Quotes</p>
                <p className="text-2xl font-bold text-green-600">{quoteStats.totalQuotes}</p>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Quote Value</p>
                <p className="text-2xl font-bold text-purple-600">£{quoteStats.averageQuoteValue}</p>
              </div>
              <Mail className="w-8 h-8 text-purple-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Today's Activity</p>
                <p className="text-2xl font-bold text-cyan-600">{stats.todayRequests + quoteStats.todayQuotes}</p>
              </div>
              <Calendar className="w-8 h-8 text-cyan-600" />
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('consultations')}
              className={`flex-1 px-6 py-4 text-sm font-medium ${
                activeTab === 'consultations'
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Consultation Requests ({stats.totalRequests})
            </button>
            <button
              onClick={() => setActiveTab('quotes')}
              className={`flex-1 px-6 py-4 text-sm font-medium ${
                activeTab === 'quotes'
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Quick Quotes ({quoteStats.totalQuotes})
            </button>
          </div>
        </div>

        {/* Filters and Actions */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-6">
          <div className="flex flex-wrap gap-4 items-center justify-between">
            <div className="flex flex-wrap gap-4">
              <div className="relative">
                <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <select
                value={serviceFilter}
                onChange={(e) => setServiceFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Services</option>
                {allServices.map(service => (
                  <option key={service} value={service}>{service}</option>
                ))}
              </select>
            </div>

            <button
              onClick={exportToCSV}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>Export {activeTab === 'consultations' ? 'Requests' : 'Quotes'}</span>
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Service
                  </th>
                  {activeTab === 'quotes' && (
                    <>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Property
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Quote
                      </th>
                    </>
                  )}
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {activeTab === 'consultations' ? (
                  filteredRequests.map((request) => (
                    <tr key={request.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{request.name}</div>
                          <div className="text-sm text-gray-500">{request.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                          {request.service}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(request.created_at || '').toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => setSelectedRequest(request)}
                          className="text-blue-600 hover:text-blue-900 mr-3"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <a
                          href={`mailto:${request.email}`}
                          className="text-green-600 hover:text-green-900"
                        >
                          <Mail className="w-4 h-4" />
                        </a>
                      </td>
                    </tr>
                  ))
                ) : (
                  (filteredData as QuickQuote[]).map((quote) => (
                    <tr key={quote.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{quote.name}</div>
                          <div className="text-sm text-gray-500">{quote.email}</div>
                          <div className="text-sm text-gray-500">{quote.phone}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                          {quote.service}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{quote.property_size}</div>
                        <div className="text-sm text-gray-500">{quote.frequency}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">£{quote.estimated_price}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(quote.created_at || '').toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <a
                          href={`mailto:${quote.email}?subject=Your Quick Quote - £${quote.estimated_price}`}
                          className="text-green-600 hover:text-green-900 mr-3"
                        >
                          <Mail className="w-4 h-4" />
                        </a>
                        <a
                          href={`tel:${quote.phone}`}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          <Phone className="w-4 h-4" />
                        </a>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {filteredData.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">
                No {activeTab === 'consultations' ? 'consultation requests' : 'quick quotes'} found.
              </p>
            </div>
          )}
        </div>

        {/* Request Detail Modal */}
        {selectedRequest && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-gray-800">Request Details</h3>
                  <button
                    onClick={() => setSelectedRequest(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                    <p className="text-gray-900">{selectedRequest.name}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <p className="text-gray-900">{selectedRequest.email}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Service</label>
                    <p className="text-gray-900">{selectedRequest.service}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                    <p className="text-gray-900">{selectedRequest.message || 'No message provided'}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date Submitted</label>
                    <p className="text-gray-900">
                      {new Date(selectedRequest.created_at || '').toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <a
                    href={`mailto:${selectedRequest.email}?subject=Re: ${selectedRequest.service} Inquiry`}
                    className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-center"
                  >
                    Reply via Email
                  </a>
                  <a
                    href={`tel:${selectedRequest.email}`}
                    className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-center"
                  >
                    Call Customer
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}