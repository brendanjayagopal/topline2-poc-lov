import { AlertTriangle, Image } from "lucide-react";
import { forwardRef } from "react";

interface PowerPointSlidePreviewProps {
  compact?: boolean;
  customTemplate?: string | null;
}

export const PowerPointSlidePreview = forwardRef<HTMLDivElement, PowerPointSlidePreviewProps>(
  ({ compact = false, customTemplate = null }, ref) => {
    // If custom template is provided, show it as the slide background/reference
    if (customTemplate) {
      if (compact) {
        return (
          <div className="bg-[#1a1f2e] rounded overflow-hidden text-white p-2 relative">
            <img 
              src={customTemplate} 
              alt="Custom presentation template" 
              className="w-full h-full object-cover absolute inset-0 opacity-30"
            />
            <div className="relative z-10">
              <div className="text-[#f59e0b] text-[6px] font-bold tracking-wider mb-0.5">CUSTOM TEMPLATE</div>
              <div className="text-[8px] font-bold mb-0.5">Mid-Campaign Update</div>
              <div className="text-[5px] text-gray-400 mb-1.5">Using uploaded template design</div>
              
              <div className="flex gap-1 mb-1.5">
                <div className="flex-1 bg-[#1e2538]/80 border-l-2 border-green-500 p-1 rounded-r">
                  <div className="text-[5px] text-green-400 font-bold">AUDIO REACH</div>
                  <div className="text-[10px] font-bold">2.4M</div>
                </div>
                <div className="flex-1 bg-[#1e2538]/80 border-l-2 border-teal-500 p-1 rounded-r">
                  <div className="text-[5px] text-teal-400 font-bold">FOOT TRAFFIC</div>
                  <div className="text-[10px] font-bold">12,847</div>
                </div>
              </div>
            </div>
          </div>
        );
      }

      return (
        <div ref={ref} className="bg-[#1a1f2e] rounded-lg overflow-hidden shadow-xl max-w-[800px] mx-auto relative">
          {/* Custom Template Background */}
          <img 
            src={customTemplate} 
            alt="Custom presentation template" 
            className="w-full h-auto"
          />
          
          {/* Overlay with metrics */}
          <div className="absolute inset-0 bg-black/60 p-8 flex flex-col">
            {/* Header */}
            <div className="mb-6">
              <div className="text-[#f59e0b] text-sm font-bold tracking-wider mb-2">CUSTOM TEMPLATE • MID-CAMPAIGN UPDATE</div>
              <h1 className="text-white text-3xl font-bold mb-2">Holiday Brand Awareness Campaign</h1>
              <div className="text-gray-400 text-sm">Week 4 of 8 • 28 Days Remaining • Ending January 28, 2026</div>
            </div>

            {/* Metrics Row */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-[#1e2538]/90 border-l-4 border-green-500 p-5 rounded-r-lg backdrop-blur-sm">
                <div className="text-green-400 text-xs font-bold tracking-wider mb-2">AUDIO REACH</div>
                <div className="text-white text-4xl font-bold mb-1">2.4M</div>
                <div className="text-gray-400 text-xs">Total Impressions</div>
              </div>

              <div className="bg-[#1e2538]/90 border-l-4 border-teal-500 p-5 rounded-r-lg backdrop-blur-sm">
                <div className="text-teal-400 text-xs font-bold tracking-wider mb-2">FOOT TRAFFIC</div>
                <div className="text-white text-4xl font-bold mb-1">12,847</div>
                <div className="text-gray-400 text-xs">Store Visits</div>
              </div>

              <div className="bg-[#1e2538]/90 border-l-4 border-orange-500 p-5 rounded-r-lg backdrop-blur-sm">
                <div className="text-orange-400 text-xs font-bold tracking-wider mb-2">DIGITAL IMPACT</div>
                <div className="text-green-400 text-4xl font-bold mb-1">+31%</div>
                <div className="text-gray-400 text-xs">Website Traffic Lift</div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-auto pt-4 border-t border-gray-700">
              <div className="text-gray-500 text-xs">
                Generated using custom template • Final campaign wrap-up report: February 4th
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (compact) {
      return (
        <div className="bg-[#1a1f2e] rounded overflow-hidden text-white p-2">
          {/* Compact Header */}
          <div className="text-[#f59e0b] text-[6px] font-bold tracking-wider mb-0.5">MID-CAMPAIGN UPDATE</div>
          <div className="text-[8px] font-bold mb-0.5">Holiday Brand Awareness</div>
          <div className="text-[5px] text-gray-400 mb-1.5">Week 4 of 8 • 28 Days Remaining</div>
          
          {/* Mini Metrics Row */}
          <div className="flex gap-1 mb-1.5">
            <div className="flex-1 bg-[#1e2538] border-l-2 border-green-500 p-1 rounded-r">
              <div className="text-[5px] text-green-400 font-bold">AUDIO REACH</div>
              <div className="text-[10px] font-bold">2.4M</div>
            </div>
            <div className="flex-1 bg-[#1e2538] border-l-2 border-teal-500 p-1 rounded-r">
              <div className="text-[5px] text-teal-400 font-bold">FOOT TRAFFIC</div>
              <div className="text-[10px] font-bold">12,847</div>
            </div>
            <div className="flex-1 bg-[#1e2538] border-l-2 border-orange-500 p-1 rounded-r">
              <div className="text-[5px] text-orange-400 font-bold">DIGITAL</div>
              <div className="text-[10px] font-bold text-green-400">+31%</div>
            </div>
          </div>
          
          {/* Mini Standout */}
          <div className="bg-[#7f1d1d] rounded p-1">
            <div className="text-[5px] text-yellow-400 font-bold">STANDOUT PERFORMER</div>
            <div className="text-[6px] font-semibold">Morning Drive on KISS FM</div>
          </div>
        </div>
      );
    }

    return (
      <div ref={ref} className="bg-[#1a1f2e] rounded-lg overflow-hidden shadow-xl max-w-[800px] mx-auto">
        {/* Slide Content */}
        <div className="p-8">
          {/* Header */}
          <div className="mb-6">
            <div className="text-[#f59e0b] text-sm font-bold tracking-wider mb-2">MID-CAMPAIGN UPDATE</div>
            <h1 className="text-white text-3xl font-bold mb-2">Holiday Brand Awareness Campaign</h1>
            <div className="text-gray-400 text-sm">Week 4 of 8 • 28 Days Remaining • Ending January 28, 2026</div>
          </div>

          {/* Metrics Row */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            {/* Audio Reach */}
            <div className="bg-[#1e2538] border-l-4 border-green-500 p-5 rounded-r-lg">
              <div className="text-green-400 text-xs font-bold tracking-wider mb-2">AUDIO REACH</div>
              <div className="text-white text-4xl font-bold mb-1">2.4M</div>
              <div className="text-gray-400 text-xs mb-3">Total Impressions</div>
              <div className="flex gap-6">
                <div>
                  <div className="text-white text-lg font-bold">485K</div>
                  <div className="text-gray-500 text-xs">Unique Reach</div>
                </div>
                <div>
                  <div className="text-white text-lg font-bold">4.9x</div>
                  <div className="text-gray-500 text-xs">Avg Frequency</div>
                </div>
              </div>
            </div>

            {/* Foot Traffic */}
            <div className="bg-[#1e2538] border-l-4 border-teal-500 p-5 rounded-r-lg">
              <div className="text-teal-400 text-xs font-bold tracking-wider mb-2">FOOT TRAFFIC</div>
              <div className="text-white text-4xl font-bold mb-1">12,847</div>
              <div className="text-gray-400 text-xs mb-3">Store Visits</div>
              <div className="flex gap-6">
                <div>
                  <div className="text-teal-400 text-lg font-bold">+23%</div>
                  <div className="text-gray-500 text-xs">vs. Baseline</div>
                </div>
                <div>
                  <div className="text-white text-lg font-bold">2.6%</div>
                  <div className="text-gray-500 text-xs">Visit Rate</div>
                </div>
              </div>
            </div>

            {/* Digital Impact */}
            <div className="bg-[#1e2538] border-l-4 border-orange-500 p-5 rounded-r-lg">
              <div className="text-orange-400 text-xs font-bold tracking-wider mb-2">DIGITAL IMPACT</div>
              <div className="text-green-400 text-4xl font-bold mb-1">+31%</div>
              <div className="text-gray-400 text-xs mb-3">Website Traffic Lift</div>
              <div className="flex gap-6">
                <div>
                  <div className="text-white text-lg font-bold">+18%</div>
                  <div className="text-gray-500 text-xs">Direct Traffic</div>
                </div>
                <div>
                  <div className="text-white text-lg font-bold">3:42</div>
                  <div className="text-gray-500 text-xs">Time on Site</div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Row */}
          <div className="grid grid-cols-5 gap-4">
            {/* Standout Performer - Takes 3 columns */}
            <div className="col-span-3 bg-[#7f1d1d] rounded-lg p-5">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-5 h-5 text-yellow-400" />
                <span className="text-yellow-400 text-xs font-bold tracking-wider">STANDOUT PERFORMER</span>
              </div>
              <h3 className="text-white text-xl font-bold mb-2">Morning Drive on KISS FM</h3>
              <p className="text-gray-300 text-sm mb-4">
                18% higher engagement than other dayparts. Consider increasing morning allocation for second half of flight.
              </p>
              <div className="bg-[#991b1b] rounded px-4 py-3">
                <span className="text-white text-sm font-semibold">
                  Recommendation: Add 2-week extension to capitalize on momentum
                </span>
              </div>
            </div>

            {/* Location Analytics - Takes 2 columns */}
            <div className="col-span-2 bg-[#1e2538] rounded-lg p-5">
              <div className="text-purple-400 text-xs font-bold tracking-wider mb-4">LOCATION ANALYTICS</div>
              <div className="text-white text-5xl font-bold mb-1">68%</div>
              <div className="text-gray-400 text-sm mb-4">Trade Area Penetration</div>
              
              <div className="space-y-3">
                <div>
                  <div className="text-gray-400 text-xs font-semibold">Peak Visit Days</div>
                  <div className="text-white text-sm">Thursday - Saturday</div>
                </div>
                <div>
                  <div className="text-gray-400 text-xs font-semibold">Competitor Cross-Shop</div>
                  <div className="text-white text-2xl font-bold">14%</div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-6 pt-4 border-t border-gray-700">
            <div className="text-gray-500 text-xs">
              Final campaign wrap-up report: February 4th • Monitoring daily performance
            </div>
          </div>
        </div>
      </div>
    );
  }
);

PowerPointSlidePreview.displayName = "PowerPointSlidePreview";
