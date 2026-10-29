import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';

export default function Landing() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-600 via-teal-700 to-blue-800 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-300 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
          <div className="max-w-3xl">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight">
              Your Medical Records,{' '}
              <span className="text-teal-200">One Scan Away</span>
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-teal-100 leading-relaxed">
              MedVault stores your critical medical information — blood group, allergies,
              medications, conditions — in one secure place. In an emergency, a simple QR
              scan gives first responders instant access to life-saving data.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4">
              <Link to="/register">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto bg-white text-teal-700 hover:bg-teal-50">
                  Get Started Free →
                </Button>
              </Link>
              <a href="#how-it-works">
                <Button variant="ghost" size="lg" className="w-full sm:w-auto text-white border border-white/30 hover:bg-white/10">
                  How It Works
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-4">
            Everything You Need
          </h2>
          <p className="text-center text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-16">
            From daily health management to emergency preparedness, MedVault has you covered.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: '🩸', title: 'Blood Group & Allergies', desc: 'Critical info front and center for emergencies.' },
              { icon: '💊', title: 'Medications & Conditions', desc: 'Keep an up-to-date list of all your medications and diagnoses.' },
              { icon: '📄', title: 'Medical Reports', desc: 'Upload and organize lab reports, prescriptions, and scans.' },
              { icon: '📱', title: 'QR Emergency Access', desc: 'Unique QR code that paramedics can scan — no login needed.' },
              { icon: '📞', title: 'Emergency Contacts', desc: 'One-tap calling for your emergency contacts from the QR page.' },
              { icon: '🔒', title: 'Bank-Level Security', desc: 'AES-256 encryption, JWT auth, role-based access control.' },
              { icon: '🤖', title: 'AI Health Assistant', desc: 'Summarize reports, check drug interactions, and chat about your records.' },
              { icon: '👨‍⚕️', title: 'Doctor Sharing', desc: 'Grant your doctor secure access to your full medical profile.' },
              { icon: '🌐', title: 'Multilingual Support', desc: 'Emergency card translatable to Hindi and other languages.' },
            ].map((feature) => (
              <div key={feature.title} className="card hover:shadow-md transition-shadow">
                <span className="text-3xl mb-3 block">{feature.icon}</span>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-16">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '1', title: 'Create Your Profile', desc: 'Sign up and enter your blood group, allergies, medications, and emergency contacts.' },
              { step: '2', title: 'Get Your QR Code', desc: 'A unique QR code is auto-generated. Download it, print it, keep it in your wallet.' },
              { step: '3', title: 'Emergency? Scan It.', desc: 'Paramedics scan your QR and instantly see life-saving info. No app, no login needed.' },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center text-2xl font-bold text-teal-700 dark:text-teal-400">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">{item.title}</h3>
                <p className="text-gray-500 dark:text-gray-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-teal-700 text-white text-center">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-3xl font-bold mb-4">Ready to Protect Your Health Data?</h2>
          <p className="text-teal-100 mb-8 text-lg">
            Join thousands of patients who trust MedVault with their medical records.
          </p>
          <Link to="/register">
            <Button size="lg" className="bg-white text-teal-700 hover:bg-teal-50 font-semibold">
              Create Free Account
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
