import React from 'react';

export default function Landing({ onNavigate }) {
  return (
    <div className="bg-surface text-on-surface antialiased min-h-screen flex flex-col font-body-md">
      
      {/* Hero Section */}
      <section className="relative hero-pattern text-on-primary min-h-[600px] flex items-center overflow-hidden bg-primary">
        <div className="absolute inset-0 z-0 opacity-20">
          <img 
            className="w-full h-full object-cover" 
            alt="A sweeping aerial photograph of a clean, modern city skyline at dusk" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuARDxS8kMEpjWUvwCeUed6Jkq_SyNlvRwgawf6J4uJpahh39R1Ykz2ui9-zy321yys-eAHolNJEeo4PrppBz4rKuHio6itxMqOHs7oEXk7sycHTtbwkeE-JhwdWPm_2-02t6E1XBSvSDk4XLNTpE9eQ1cRTKl3L_2N_hlVeUvCFaSRBkLLkDpJMIQ4QTImV4-vX3VRCaKNuG7BNIM40NdE7bzgcXDPB1cBH92TEfJr7L9aOWSZU_Gg"
          />
        </div>
        <div className="relative z-10 w-full max-w-container-max mx-auto px-gutter py-margin-desktop grid md:grid-cols-2 gap-margin-desktop items-center">
          <div className="flex flex-col gap-stack-lg text-left">
            <h1 className="font-headline-xl text-headline-lg-mobile md:text-headline-xl font-bold leading-tight text-white">
              Building Better Communities, Together.
            </h1>
            <p className="font-body-lg text-body-lg text-primary-fixed-dim max-w-xl">
              The modern way for citizens to report, track, and resolve local issues in partnership with municipal governance.
            </p>
            <div className="flex flex-wrap gap-stack-md mt-4">
              <button 
                onClick={() => onNavigate('login')}
                className="px-6 py-3 bg-secondary text-on-secondary rounded-full font-label-md text-label-md hover:bg-[#004f4f] transition-colors flex items-center gap-2 cursor-pointer border-none"
              >
                <span>Report an Issue</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>
              <button 
                onClick={() => onNavigate('login')}
                className="px-6 py-3 bg-transparent border border-outline-variant text-white rounded-full font-label-md text-label-md hover:bg-white/10 transition-colors flex items-center gap-2 cursor-pointer"
              >
                <span class="material-symbols-outlined text-[18px]">search</span>
                <span>Browse Public Reports</span>
              </button>
            </div>
          </div>
          <div className="hidden md:flex justify-end">
            {/* Decorative abstract visual for the hero */}
            <div className="w-full max-w-md aspect-square bg-white/5 rounded-2xl border border-white/10 p-6 backdrop-blur-sm relative shadow-2xl">
              <div className="absolute top-4 right-4 bg-secondary text-on-secondary text-xs px-2 py-1 rounded-full font-bold">LIVE</div>
              <div className="flex flex-col gap-4 h-full">
                <div className="h-1/3 bg-white/10 rounded-lg animate-pulse"></div>
                <div className="grid grid-cols-2 gap-4 h-1/3">
                  <div className="bg-white/10 rounded-lg animate-pulse" style={{ animationDelay: '150ms' }}></div>
                  <div className="bg-white/10 rounded-lg animate-pulse" style={{ animationDelay: '300ms' }}></div>
                </div>
                <div className="h-1/3 bg-white/10 rounded-lg animate-pulse" style={{ animationDelay: '450ms' }}></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="py-margin-desktop bg-surface-container-low">
        <div className="max-w-container-max mx-auto px-gutter">
          <div className="text-center mb-margin-desktop max-w-2xl mx-auto">
            <h2 className="font-headline-lg text-headline-lg text-primary mb-stack-md">Empowering Civic Participation</h2>
            <p className="font-body-md text-body-md text-on-surface-variant">Streamlined tools designed to bridge the gap between residents and city officials.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-gutter text-left">
            {/* Feature 1 */}
            <div className="bg-surface rounded-xl p-stack-lg border border-outline-variant shadow-sm hover:shadow-md transition-shadow flex flex-col items-start gap-stack-md">
              <div className="w-12 h-12 bg-primary-fixed rounded-lg flex items-center justify-center text-primary-container">
                <span className="material-symbols-outlined fill-icon text-[24px]">smartphone</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Easy Reporting</h3>
              <p className="font-body-md text-body-md text-on-surface-variant">Mobile-first reporting allows you to quickly submit issues with photos and precise GPS mapping directly from your device.</p>
            </div>
            {/* Feature 2 */}
            <div className="bg-surface rounded-xl p-stack-lg border border-outline-variant shadow-sm hover:shadow-md transition-shadow flex flex-col items-start gap-stack-md">
              <div className="w-12 h-12 bg-primary-fixed rounded-lg flex items-center justify-center text-primary-container">
                <span className="material-symbols-outlined fill-icon text-[24px]">track_changes</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Real-time Tracking</h3>
              <p className="font-body-md text-body-md text-on-surface-variant">Stay updated on every stage of your report. Receive notifications when your issue is assigned, reviewed, and successfully resolved.</p>
            </div>
            {/* Feature 3 */}
            <div className="bg-surface rounded-xl p-stack-lg border border-outline-variant shadow-sm hover:shadow-md transition-shadow flex flex-col items-start gap-stack-md">
              <div className="w-12 h-12 bg-primary-fixed rounded-lg flex items-center justify-center text-primary-container">
                <span className="material-symbols-outlined fill-icon text-[24px]">account_balance</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Transparent Governance</h3>
              <p className="font-body-md text-body-md text-on-surface-variant">See how your city is working for you. Access public dashboards detailing resolution times and departmental performance metrics.</p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-margin-desktop bg-surface">
        <div className="max-w-container-max mx-auto px-gutter">
          <div className="flex flex-col md:flex-row items-center gap-margin-desktop">
            <div className="w-full md:w-1/2">
              <div className="rounded-xl overflow-hidden shadow-lg border border-outline-variant aspect-video bg-surface-container-high relative">
                <img 
                  className="w-full h-full object-cover opacity-90 grayscale-[20%]" 
                  alt="A close-up of a citizen using a smartphone to take a photo of a road pothole" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuAXwH5hy_Bjqv3bqdCSZmTEGx-FtICnr48Dvs2ws0iuUtGvv3LML42LreI7DKSISR6mRPzPsTmuS-yOxJ3s4Srkrt8lAWJiKKsLWGMCXD2VuRdL5-wFufCYpRf4RP1Sx9d-qe_xnvltFmlUxIKVb1oFoYb2eI7Mxcu_7NQUSh3y3JptmN5aXUHQdBl3wh7x6Iq0wX0OuEKMc7F6j0Sru6NOYcaRaotS4dwxFRJyYPeqmkf5Vc8rUmY"
                />
              </div>
            </div>
            <div className="w-full md:w-1/2 flex flex-col gap-stack-lg text-left">
              <div>
                <h2 className="font-headline-lg text-headline-lg text-primary mb-stack-sm font-bold">How it Works</h2>
                <p className="font-body-md text-body-md text-on-surface-variant">A streamlined process to turn community observations into concrete municipal action.</p>
              </div>
              <div className="flex flex-col gap-stack-md relative">
                {/* Connecting line */}
                <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-surface-variant z-0"></div>
                {/* Step 1 */}
                <div className="flex gap-stack-md relative z-10">
                  <div className="w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-lg shrink-0 shadow-sm">1</div>
                  <div className="pt-2">
                    <h4 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Report</h4>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">Spot an issue? Snap a photo, add a brief description, and submit it through our intuitive platform.</p>
                  </div>
                </div>
                {/* Step 2 */}
                <div className="flex gap-stack-md relative z-10">
                  <div className="w-12 h-12 rounded-full bg-surface-variant text-on-surface-variant flex items-center justify-center font-bold text-lg shrink-0 border-2 border-outline-variant">2</div>
                  <div className="pt-2">
                    <h4 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Assign</h4>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">Our intelligent routing system immediately directs your report to the correct municipal department.</p>
                  </div>
                </div>
                {/* Step 3 */}
                <div className="flex gap-stack-md relative z-10">
                  <div className="w-12 h-12 rounded-full bg-surface-variant text-on-surface-variant flex items-center justify-center font-bold text-lg shrink-0 border-2 border-outline-variant">3</div>
                  <div className="pt-2">
                    <h4 className="font-headline-sm text-headline-sm text-on-surface font-semibold">Resolve</h4>
                    <p className="font-body-sm text-body-sm text-on-surface-variant mt-1">City workers address the issue, and you are notified instantly when the work is complete.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stat Counter */}
      <section className="py-margin-desktop bg-primary-container text-on-primary">
        <div className="max-w-container-max mx-auto px-gutter">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter text-center divide-x divide-white/20">
            <div className="flex flex-col gap-stack-sm p-4">
              <span className="font-headline-xl text-headline-xl font-bold text-white">15k+</span>
              <span className="font-body-sm text-body-sm text-primary-fixed-dim">Issues Resolved</span>
            </div>
            <div className="flex flex-col gap-stack-sm p-4">
              <span className="font-headline-xl text-headline-xl font-bold text-white">24/7</span>
              <span className="font-body-sm text-body-sm text-primary-fixed-dim">System Monitoring</span>
            </div>
            <div className="flex flex-col gap-stack-sm p-4">
              <span className="font-headline-xl text-headline-xl font-bold text-white">50+</span>
              <span className="font-body-sm text-body-sm text-primary-fixed-dim">Departments Connected</span>
            </div>
            <div className="flex flex-col gap-stack-sm p-4">
              <span className="font-headline-xl text-headline-xl font-bold text-white">98%</span>
              <span className="font-body-sm text-body-sm text-primary-fixed-dim">Citizen Satisfaction</span>
            </div>
          </div>
        </div>
      </section>
      
    </div>
  );
}
