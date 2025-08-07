import React, { useState } from 'react';
import { 
  Zap, 
  Mail, 
  Calendar, 
  BarChart3, 
  Webhook, 
  ExternalLink,
  Copy,
  Check
} from 'lucide-react';

export default function IntegrationSetup() {
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  const webhookUrl = `${window.location.origin}/api/webhook`;

  const copyWebhookUrl = () => {
    navigator.clipboard.writeText(webhookUrl);
    setCopiedWebhook(true);
    setTimeout(() => setCopiedWebhook(false), 2000);
  };

  const integrations = [
    {
      name: 'HubSpot CRM',
      description: 'Free CRM with lead management and email automation',
      icon: BarChart3,
      color: 'bg-orange-100 text-orange-600',
      setup: [
        'Create free HubSpot account',
        'Go to Settings > Integrations > API key',
        'Copy your API key',
        'Use Zapier to connect form submissions'
      ],
      benefits: ['Lead scoring', 'Email sequences', 'Deal pipeline', 'Contact management']
    },
    {
      name: 'Zapier Automation',
      description: 'Connect your form to 5000+ apps automatically',
      icon: Zap,
      color: 'bg-purple-100 text-purple-600',
      setup: [
        'Create Zapier account',
        'Create new Zap with Webhook trigger',
        'Use the webhook URL below',
        'Connect to your preferred apps'
      ],
      benefits: ['Auto-email responses', 'Slack notifications', 'Google Sheets logging', 'CRM updates']
    },
    {
      name: 'Mailchimp',
      description: 'Email marketing and customer communication',
      icon: Mail,
      color: 'bg-yellow-100 text-yellow-600',
      setup: [
        'Create Mailchimp account',
        'Create audience/list',
        'Get API key from Account > Extras > API keys',
        'Use Zapier to add form submissions to list'
      ],
      benefits: ['Email campaigns', 'Customer segmentation', 'Automated follow-ups', 'Analytics']
    },
    {
      name: 'Calendly',
      description: 'Direct booking and appointment scheduling',
      icon: Calendar,
      color: 'bg-blue-100 text-blue-600',
      setup: [
        'Create Calendly account',
        'Set up your availability',
        'Create booking link',
        'Add link to your website'
      ],
      benefits: ['Automatic scheduling', 'Calendar sync', 'Reminder emails', 'Time zone handling']
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Integration Setup</h1>
          <p className="text-gray-600">Connect your lead capture system with popular business tools</p>
        </div>

        {/* Webhook URL */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="flex items-center space-x-2 mb-4">
            <Webhook className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-800">Webhook URL</h3>
          </div>
          <p className="text-gray-600 mb-4">
            Use this URL to connect your form data to external services via Zapier or direct webhooks:
          </p>
          <div className="flex items-center space-x-2 bg-gray-50 p-3 rounded-lg">
            <code className="flex-1 text-sm text-gray-800 font-mono">{webhookUrl}</code>
            <button
              onClick={copyWebhookUrl}
              className="flex items-center space-x-1 bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700 transition-colors"
            >
              {copiedWebhook ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedWebhook ? 'Copied!' : 'Copy'}</span>
            </button>
          </div>
        </div>

        {/* Integration Cards */}
        <div className="grid md:grid-cols-2 gap-8">
          {integrations.map((integration, index) => (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${integration.color}`}>
                    <integration.icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">{integration.name}</h3>
                    <p className="text-sm text-gray-600">{integration.description}</p>
                  </div>
                </div>

                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Setup Steps:</h4>
                  <ol className="space-y-1">
                    {integration.setup.map((step, stepIndex) => (
                      <li key={stepIndex} className="text-sm text-gray-600 flex items-start">
                        <span className="text-blue-600 font-medium mr-2">{stepIndex + 1}.</span>
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="mb-6">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Benefits:</h4>
                  <div className="flex flex-wrap gap-2">
                    {integration.benefits.map((benefit, benefitIndex) => (
                      <span
                        key={benefitIndex}
                        className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                      >
                        {benefit}
                      </span>
                    ))}
                  </div>
                </div>

                <button className="w-full bg-gray-800 text-white py-2 rounded-lg hover:bg-gray-900 transition-colors flex items-center justify-center space-x-2">
                  <span>Get Started</span>
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Setup Guide */}
        <div className="mt-12 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl p-8 text-white">
          <h2 className="text-2xl font-bold mb-4">Quick Setup Recommendation</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white/10 rounded-lg p-4">
              <h3 className="font-semibold mb-2">🚀 Immediate (Free)</h3>
              <p className="text-sm text-blue-100">
                Use the built-in dashboard to view all leads. Export to CSV for external use.
              </p>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <h3 className="font-semibold mb-2">📧 Email Automation</h3>
              <p className="text-sm text-blue-100">
                Connect to Zapier → Mailchimp for automatic email responses and lead nurturing.
              </p>
            </div>
            <div className="bg-white/10 rounded-lg p-4">
              <h3 className="font-semibold mb-2">📊 Full CRM</h3>
              <p className="text-sm text-blue-100">
                Integrate with HubSpot for complete lead management, deal tracking, and analytics.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}