import React from "react";

export default function Loading() {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[#fbf9f9] px-4 font-sans text-[#1b1c1c]">
      <div className="flex flex-col items-center justify-center gap-5 text-center">
        {/* Animated Custom Spinner */}
        <div className="relative flex h-12 w-12 items-center justify-center">
          {/* Outer track ring */}
          <div className="absolute h-full w-full rounded-full border-3 border-[#e7ded2]" />
          {/* Active spinning ring */}
          <div className="h-full w-full animate-spin rounded-full border-3 border-transparent border-t-[#162043] border-r-[#162043]" />
        </div>

        {/* Brand Text */}
        <div className="space-y-1">
          <h3 className="font-serif text-lg font-medium text-[#162043]">
            Loading Portal
          </h3>
          <p className="text-xs font-semibold tracking-widest text-[#635e54] uppercase">
            Fetching latest records...
          </p>
        </div>
      </div>
    </div>
  );
}