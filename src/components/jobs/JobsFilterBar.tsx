"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import {
  INDUSTRY_SEGMENTS,
  EMPLOYMENT_TYPES,
  INDIAN_STATES_CITIES,
} from "@/lib/constants/alcobev";

interface JobsFilterBarProps {
  initialQuery?: string;
  initialSegment?: string;
  initialLocation?: string;
  initialType?: string;
}

export function JobsFilterBar({
  initialQuery = "",
  initialSegment = "all",
  initialLocation = "all",
  initialType = "all",
}: JobsFilterBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [segment, setSegment] = useState(initialSegment);
  const [location, setLocation] = useState(initialLocation);
  const [employmentType, setEmploymentType] = useState(initialType);

  const applyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (segment !== "all") params.set("segment", segment);
    if (location !== "all") params.set("location", location);
    if (employmentType !== "all") params.set("type", employmentType);
    const qs = params.toString();
    router.push(qs ? `/jobs?${qs}` : "/jobs");
  };

  const resetFilters = () => {
    setQuery("");
    setSegment("all");
    setLocation("all");
    setEmploymentType("all");
    router.push("/jobs");
  };

  const hasFilters =
    Boolean(query.trim()) ||
    segment !== "all" ||
    location !== "all" ||
    employmentType !== "all";

  return (
    <form
      onSubmit={applyFilters}
      className="rounded-2xl border border-[#E5E8E7] bg-white p-5 shadow-[0_6px_28px_rgba(34,43,45,0.05)]"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#7A888A]" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Role, company, or expertise..."
            className="pl-10"
            aria-label="Search opportunities"
          />
        </div>

        <div className="md:col-span-3">
          <Select
            value={segment}
            onChange={(e) => setSegment(e.target.value)}
            aria-label="Filter by industry segment"
          >
            <option value="all">All Industry Segments</option>
            {INDUSTRY_SEGMENTS.map((seg) => (
              <option key={seg.slug} value={seg.title}>
                {seg.title}
              </option>
            ))}
          </Select>
        </div>

        <div className="md:col-span-2">
          <Select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            aria-label="Filter by location"
          >
            <option value="all">All Locations</option>
            {INDIAN_STATES_CITIES.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </Select>
        </div>

        <div className="md:col-span-3 flex items-center gap-2">
          <Select
            value={employmentType}
            onChange={(e) => setEmploymentType(e.target.value)}
            aria-label="Filter by employment type"
          >
            <option value="all">All Types</option>
            {EMPLOYMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </Select>
          <Button type="submit" className="shrink-0 px-5">
            <SlidersHorizontal className="h-4 w-4" />
            <span className="hidden sm:inline">Filter</span>
          </Button>
          {hasFilters && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={resetFilters}
              aria-label="Clear filters"
              title="Clear filters"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
