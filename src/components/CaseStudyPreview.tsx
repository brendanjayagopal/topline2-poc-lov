import { forwardRef } from "react";
import iheartLogo from "@/assets/iheart-logo.png";

interface CaseStudyPreviewProps {
  sampleData: Record<string, string>;
}

export const CaseStudyPreview = forwardRef<HTMLDivElement, CaseStudyPreviewProps>(
  ({ sampleData }, ref) => {
    const companyName = sampleData.Company_Name || "Slomin's Security";
    
    return (
      <div ref={ref} className="bg-white text-gray-900 font-sans">
        {/* Cover Page */}
        <div className="bg-gradient-to-br from-[#1a1f2e] to-[#2d3447] text-white p-8 min-h-[400px] flex flex-col">
          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <img src={iheartLogo} alt="iHeartMedia" className="h-8 w-auto" />
            <span className="text-xl font-semibold">iHeartMedia</span>
          </div>
          
          {/* Main Title */}
          <div className="flex-1 flex flex-col justify-center">
            <h1 className="text-2xl md:text-3xl font-bold leading-tight mb-4">
              How iHeartMedia Radio Delivered 412 New Home Security Installations for {companyName}
            </h1>
            <p className="text-lg text-gray-300 mb-6">
              Century-Old Family Business Achieves $127 Cost Per Lead and 487% ROI Through Strategic Holiday Brand Awareness Campaign
            </p>
            <div className="flex items-center gap-4 text-sm text-gray-400">
              <span>Holiday 2025 Campaign</span>
              <span>•</span>
              <span>NYC/NJ Metro Market</span>
              <span>•</span>
              <span>Multi-Touch Attribution</span>
            </div>
          </div>
        </div>

        {/* Campaign Performance at a Glance */}
        <div className="p-8 bg-gray-50 border-b">
          <h2 className="text-xl font-bold text-[#C8102E] mb-6 text-center">Campaign Performance at a Glance</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <div className="text-2xl font-bold text-[#C8102E]">487%</div>
              <div className="text-xs text-gray-600 mt-1">Return on Investment</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <div className="text-2xl font-bold text-[#C8102E]">$1.03M</div>
              <div className="text-xs text-gray-600 mt-1">First-Year Revenue</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <div className="text-2xl font-bold text-[#C8102E]">$127</div>
              <div className="text-xs text-gray-600 mt-1">Cost Per Lead</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <div className="text-2xl font-bold text-[#C8102E]">1,378</div>
              <div className="text-xs text-gray-600 mt-1">Qualified Leads</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <div className="text-2xl font-bold text-[#1a1f2e]">412</div>
              <div className="text-xs text-gray-600 mt-1">New Installations</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <div className="text-2xl font-bold text-[#1a1f2e]">+67%</div>
              <div className="text-xs text-gray-600 mt-1">Website Traffic Lift</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <div className="text-2xl font-bold text-[#1a1f2e]">+31%</div>
              <div className="text-xs text-gray-600 mt-1">Brand Search Volume</div>
            </div>
            <div className="bg-white p-4 rounded-lg shadow-sm text-center">
              <div className="text-2xl font-bold text-green-600">5/5</div>
              <div className="text-xs text-gray-600 mt-1">Advertiser Satisfaction</div>
            </div>
          </div>
        </div>

        {/* Executive Summary */}
        <div className="p-8 border-b">
          <h2 className="text-xl font-bold text-[#1a1f2e] mb-4">Executive Summary</h2>
          <p className="text-sm text-gray-700 leading-relaxed mb-4">
            {companyName}, the largest privately-owned home security company in the United States, partnered with iHeartMedia for a strategic holiday brand awareness campaign that generated <span className="font-semibold">$1.03 million in first-year contract revenue</span> from a $175,000 investment—a <span className="font-semibold text-[#C8102E]">487% ROI</span> that transformed a century-old regional provider's competitive positioning against national chains ADT and Vivint.
          </p>
          <p className="text-sm text-gray-700 leading-relaxed mb-4">
            The Holiday 2025 campaign (9 weeks, December 8 - February 6) generated <span className="font-semibold">1,378 qualified leads</span> at a <span className="font-semibold">$127 cost per lead</span>—35% below {companyName}'s historical digital CPL of $195. The campaign drove <span className="font-semibold">412 new home security system installations</span>, a 67% website traffic lift during flight, and a 31% increase in branded search volume.
          </p>
          
          {/* Big Numbers */}
          <div className="grid grid-cols-4 gap-4 mt-6 pt-6 border-t">
            <div className="text-center">
              <div className="text-3xl font-black text-[#C8102E]">$1.03M</div>
              <div className="text-xs text-gray-500 mt-1">First-Year Contract Revenue</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-[#1a1f2e]">412</div>
              <div className="text-xs text-gray-500 mt-1">New System Installations</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-green-600">35%</div>
              <div className="text-xs text-gray-500 mt-1">More Efficient Than Digital</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-black text-[#0A66C2]">+31%</div>
              <div className="text-xs text-gray-500 mt-1">Brand Search Lift</div>
            </div>
          </div>
        </div>

        {/* Campaign Specifications */}
        <div className="p-8 bg-gray-50 border-b">
          <h2 className="text-xl font-bold text-[#1a1f2e] mb-4">Campaign Specifications</h2>
          <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm">
            <div className="flex justify-between border-b border-gray-200 pb-2">
              <span className="text-gray-600">Total Investment:</span>
              <span className="font-semibold">$175,000</span>
            </div>
            <div className="flex justify-between border-b border-gray-200 pb-2">
              <span className="text-gray-600">Flight Period:</span>
              <span className="font-semibold">9 weeks (Dec 8 - Feb 6)</span>
            </div>
            <div className="flex justify-between border-b border-gray-200 pb-2">
              <span className="text-gray-600">Format:</span>
              <span className="font-semibold">60s Endorsement + 30s DR</span>
            </div>
            <div className="flex justify-between border-b border-gray-200 pb-2">
              <span className="text-gray-600">Markets:</span>
              <span className="font-semibold">NYC Metro</span>
            </div>
          </div>
        </div>

        {/* Station Performance */}
        <div className="p-8 border-b">
          <h2 className="text-xl font-bold text-[#1a1f2e] mb-4">Station Performance Deep Dive</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[#1a1f2e] text-white">
                  <th className="text-left p-3 font-semibold">Station</th>
                  <th className="text-left p-3 font-semibold">Budget</th>
                  <th className="text-left p-3 font-semibold">Leads</th>
                  <th className="text-left p-3 font-semibold">CPL</th>
                  <th className="text-left p-3 font-semibold">Installs</th>
                  <th className="text-left p-3 font-semibold">Revenue</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="p-3 font-medium">POWER 105.1 (WWPR-FM)</td>
                  <td className="p-3">$52,500 (30%)</td>
                  <td className="p-3">386 (28%)</td>
                  <td className="p-3">$136</td>
                  <td className="p-3">107</td>
                  <td className="p-3 font-semibold text-[#C8102E]">$267,500</td>
                </tr>
                <tr className="border-b bg-gray-50">
                  <td className="p-3 font-medium">710 WOR (News/Talk)</td>
                  <td className="p-3">$52,500 (30%)</td>
                  <td className="p-3">414 (30%)</td>
                  <td className="p-3 text-green-600 font-semibold">$127</td>
                  <td className="p-3">130</td>
                  <td className="p-3 font-semibold text-[#C8102E]">$325,000</td>
                </tr>
                <tr className="border-b">
                  <td className="p-3 font-medium">106.7 Lite FM (WLTW-FM)</td>
                  <td className="p-3">$43,750 (25%)</td>
                  <td className="p-3">372 (27%)</td>
                  <td className="p-3 text-green-600 font-semibold">$118</td>
                  <td className="p-3">115</td>
                  <td className="p-3 font-semibold text-[#C8102E]">$287,500</td>
                </tr>
                <tr className="border-b bg-gray-50">
                  <td className="p-3 font-medium">Q104.3 (WAXQ-FM)</td>
                  <td className="p-3">$26,250 (15%)</td>
                  <td className="p-3">206 (15%)</td>
                  <td className="p-3">$127</td>
                  <td className="p-3">60</td>
                  <td className="p-3 font-semibold text-[#C8102E]">$150,000</td>
                </tr>
              </tbody>
              <tfoot>
                <tr className="bg-[#C8102E] text-white font-semibold">
                  <td className="p-3">TOTAL</td>
                  <td className="p-3">$175,000</td>
                  <td className="p-3">1,378</td>
                  <td className="p-3">$127 avg</td>
                  <td className="p-3">412</td>
                  <td className="p-3">$1,030,000</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Industry Benchmark Comparison */}
        <div className="p-8 bg-gray-50 border-b">
          <h2 className="text-xl font-bold text-[#1a1f2e] mb-4">Industry Benchmark Comparison</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-white">
                  <th className="text-left p-3 font-semibold border-b-2 border-gray-300">Metric</th>
                  <th className="text-left p-3 font-semibold border-b-2 border-gray-300">{companyName}</th>
                  <th className="text-left p-3 font-semibold border-b-2 border-gray-300">Benchmark</th>
                  <th className="text-left p-3 font-semibold border-b-2 border-gray-300">vs. Benchmark</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b">
                  <td className="p-3">ROI</td>
                  <td className="p-3 font-semibold text-[#C8102E]">487%</td>
                  <td className="p-3 text-gray-600">320%</td>
                  <td className="p-3 text-green-600 font-semibold">+52% outperformance</td>
                </tr>
                <tr className="border-b bg-white">
                  <td className="p-3">Cost Per Lead</td>
                  <td className="p-3 font-semibold text-[#C8102E]">$127</td>
                  <td className="p-3 text-gray-600">$165 (radio avg)</td>
                  <td className="p-3 text-green-600 font-semibold">23% more efficient</td>
                </tr>
                <tr className="border-b">
                  <td className="p-3">Lead-to-Installation Rate</td>
                  <td className="p-3 font-semibold text-[#C8102E]">29.9%</td>
                  <td className="p-3 text-gray-600">22-25%</td>
                  <td className="p-3 text-green-600 font-semibold">+20% higher conversion</td>
                </tr>
                <tr className="border-b bg-white">
                  <td className="p-3">Website Traffic Lift</td>
                  <td className="p-3 font-semibold text-[#C8102E]">+67%</td>
                  <td className="p-3 text-gray-600">+25-35%</td>
                  <td className="p-3 text-green-600 font-semibold">+91% above benchmark</td>
                </tr>
                <tr className="border-b">
                  <td className="p-3">Brand Search Lift</td>
                  <td className="p-3 font-semibold text-[#C8102E]">+31%</td>
                  <td className="p-3 text-gray-600">+18%</td>
                  <td className="p-3 text-green-600 font-semibold">+72% above benchmark</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Key Takeaways */}
        <div className="p-8 border-b">
          <h2 className="text-xl font-bold text-[#1a1f2e] mb-4">Key Takeaways for Home Services Advertisers</h2>
          <div className="grid gap-4">
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-[#C8102E] text-white flex items-center justify-center flex-shrink-0 font-bold text-sm">1</div>
              <div>
                <h3 className="font-semibold text-gray-900">Endorsements Beat Direct Response</h3>
                <p className="text-sm text-gray-600">For home services with $2,000+ purchase values, endorsement spots drove 31% lower CPL than direct response creative.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-[#C8102E] text-white flex items-center justify-center flex-shrink-0 font-bold text-sm">2</div>
              <div>
                <h3 className="font-semibold text-gray-900">Heritage & Local Identity Beat Price Promotions</h3>
                <p className="text-sm text-gray-600">68% of radio-attributed customers cited "local, family-owned" as a primary decision factor—zero mentioned promotional pricing.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-[#C8102E] text-white flex items-center justify-center flex-shrink-0 font-bold text-sm">3</div>
              <div>
                <h3 className="font-semibold text-gray-900">Radio Delivers Higher-Quality Leads</h3>
                <p className="text-sm text-gray-600">29.9% lead-to-installation rate vs. 22% for digital leads—a 36% conversion efficiency advantage.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-[#C8102E] text-white flex items-center justify-center flex-shrink-0 font-bold text-sm">4</div>
              <div>
                <h3 className="font-semibold text-gray-900">News/Talk Format Delivers Decision-Makers</h3>
                <p className="text-sm text-gray-600">710 WOR delivered the lowest CPL ($118) and highest close rate (31.4%) across all stations.</p>
              </div>
            </div>
          </div>
        </div>

        {/* What's Next */}
        <div className="p-8 bg-[#1a1f2e] text-white">
          <h2 className="text-xl font-bold mb-4">What's Next: Q1 2026 Expansion</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-[#C8102E] mb-2">Confirmed Investment</h3>
              <p className="text-2xl font-bold mb-1">$225,000</p>
              <p className="text-sm text-gray-400">+29% budget increase from Holiday campaign</p>
            </div>
            <div>
              <h3 className="font-semibold text-[#C8102E] mb-2">New Additions</h3>
              <ul className="text-sm text-gray-300 space-y-1">
                <li>• WFAN Sports Radio integration</li>
                <li>• iHeartMedia podcast network testing</li>
                <li>• New seasonal messaging: "New Year, New Security"</li>
              </ul>
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-gray-700 text-center">
            <p className="text-sm text-gray-400">
              The advertiser awarded the campaign a perfect <span className="text-green-400 font-semibold">5/5 satisfaction score</span> with immediate renewal confirmed.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 bg-white border-t text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <img src={iheartLogo} alt="iHeartMedia" className="h-6 w-auto" />
            <span className="font-semibold text-gray-900">iHeartMedia</span>
          </div>
          <p className="text-xs text-gray-500">
            © 2025 iHeartMedia. All rights reserved. This case study contains proprietary performance data.
          </p>
        </div>
      </div>
    );
  }
);

CaseStudyPreview.displayName = "CaseStudyPreview";
