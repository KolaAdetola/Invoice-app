"use client"

import React, { useState } from "react"
import { Paintbrush, Circle, CheckCircle2 } from "lucide-react"

// Template Card Interface
export interface Template {
  id: string
  series: string
  title: string
  description: string
  imageUrl: string
  isDefault?: boolean
}

// Mock Templates List matching your design
const initialTemplates: Template[] = [
  {
    id: "1",
    series: "DESIGN SERIES 01",
    title: "Minimalist Sans",
    description:
      "Clean modern typography with high contrast borders and spacious padding.",
    imageUrl:
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=600",
  },
  {
    id: "2",
    series: "DESIGN SERIES 02",
    title: "Classic Serif",
    description:
      "Timeless EB Garamond header with centered seal mark and gold accents.",
    imageUrl:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=600",
  },
  {
    id: "3",
    series: "DESIGN SERIES 03",
    title: "Modern Architectural",
    description:
      "Monospaced grid alignment designed for studios and structural consultants.",
    imageUrl:
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=600",
  },
  {
    id: "4",
    series: "DESIGN SERIES 04",
    title: "Editorial Luxe",
    description:
      "High-fashion editorial layout with warm cream background and script signatures.",
    imageUrl:
      "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&q=80&w=600",
  },
  {
    id: "5",
    series: "DESIGN SERIES 05",
    title: "Brutalists Soft",
    description:
      "Thick soft borders, crisp dark contrast, and heavy tabular numbers.",
    imageUrl:
      "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&q=80&w=600",
    isDefault: true, // Currently active default template
  },
  {
    id: "6",
    series: "DESIGN SERIES 06",
    title: "Swiss Gallery",
    description:
      "Asymmetric header grid with clean sans-serif typography and minimal divider rules.",
    imageUrl:
      "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?auto=format&fit=crop&q=80&w=600",
  },
]

export default function TemplatesPage() {
  const [defaultId, setDefaultId] = useState<string>("5")

  return (
    <div className="min-h-screen bg-[#fbf9f9] text-[#1b1c1c] p-8 space-y-8 font-sans">
      {/* 1. Top Header Banner */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-[#e7ded2] bg-white p-8 shadow-xs">
        <div>
          <span className="text-[10px] font-bold tracking-widest text-[#635e54] uppercase">
            EDITORIAL DESIGNS
          </span>
          <h1 className="mt-1 font-serif text-3xl font-normal text-[#162043]">
            Statement Templates
          </h1>
          <p className="mt-1 text-xs font-medium text-[#635e54]">
            Choose from our curated collection of high-fashion and architectural invoice themes.
          </p>
        </div>

        <button className="flex items-center gap-2 rounded-xl bg-[#162043] px-6 py-3 text-xs font-bold tracking-wider text-white shadow-sm transition-all hover:bg-[#2c365a] active:scale-[0.99]">
          <Paintbrush className="h-4 w-4" />
          <span>REQUEST BESPOKE DESIGN</span>
        </button>
      </section>

      {/* 2. Templates Card Grid */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {initialTemplates.map((template) => {
          const isActive = defaultId === template.id

          return (
            <div
              key={template.id}
              className={`group flex flex-col justify-between overflow-hidden rounded-2xl border transition-all duration-200 bg-white ${
                isActive
                  ? "border-[#162043] ring-1 ring-[#162043] shadow-md"
                  : "border-[#e7ded2] shadow-xs hover:shadow-md"
              }`}
            >
              <div>
                {/* Image Header Box */}
                <div className="relative h-48 w-full overflow-hidden bg-[#162043]/10">
                  <img
                    src={template.imageUrl}
                    alt={template.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {/* Dark Gradient Overlay for Series Label readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

                  {/* Series Label */}
                  <span className="absolute bottom-3 left-4 font-mono text-[10px] font-bold tracking-widest text-white uppercase drop-shadow-sm">
                    {template.series}
                  </span>

                  {/* Default Active Badge */}
                  {isActive && (
                    <span className="absolute top-3 right-3 rounded-md bg-[#162043] px-2.5 py-1 text-[9px] font-bold tracking-wider text-white uppercase">
                      DEFAULT ACTIVE
                    </span>
                  )}
                </div>

                {/* Card Body Content */}
                <div className="p-6">
                  <h3 className="font-serif text-xl font-normal text-[#162043]">
                    {template.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#635e54]">
                    {template.description}
                  </p>
                </div>
              </div>

              {/* Set as Default Action Button */}
              <div className="p-6 pt-0">
                {isActive ? (
                  <button
                    disabled
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#d1fae5] py-3 text-xs font-bold tracking-wider text-[#047857]"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    <span>ACTIVE DEFAULT</span>
                  </button>
                ) : (
                  <button
                    onClick={() => setDefaultId(template.id)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#f0eded]/70 py-3 text-xs font-bold tracking-wider text-[#162043] transition-colors hover:bg-[#e7ded2]"
                  >
                    <Circle className="h-4 w-4 stroke-[2]" />
                    <span>SET AS DEFAULT</span>
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </section>
    </div>
  )
}