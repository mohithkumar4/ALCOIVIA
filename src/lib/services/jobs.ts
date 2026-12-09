import { createClient } from "@/lib/supabase/server";
import type { Job } from "@/types/database";

export interface JobFilters {
  query?: string;
  segment?: string;
  location?: string;
  employmentType?: string;
  featuredOnly?: boolean;
  limit?: number;
}

export async function getPublishedJobs(filters: JobFilters = {}): Promise<{
  jobs: Job[];
  error: string | null;
}> {
  try {
    const supabase = await createClient();
    let req = supabase
      .from("jobs")
      .select("*")
      .eq("status", "open")
      .order("is_featured", { ascending: false })
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (filters.featuredOnly) {
      req = req.eq("is_featured", true);
    }

    if (filters.segment && filters.segment !== "all") {
      req = req.eq("industry_segment", filters.segment);
    }

    if (filters.location && filters.location !== "all") {
      req = req.ilike("location", `%${filters.location}%`);
    }

    if (filters.employmentType && filters.employmentType !== "all") {
      req = req.eq("employment_type", filters.employmentType);
    }

    if (filters.query && filters.query.trim()) {
      const q = filters.query.trim();
      req = req.or(
        `title.ilike.%${q}%,company_name.ilike.%${q}%,industry_segment.ilike.%${q}%,location.ilike.%${q}%`
      );
    }

    if (filters.limit) {
      req = req.limit(filters.limit);
    }

    const { data, error } = await req;

    if (error) {
      return { jobs: [], error: error.message };
    }

    return { jobs: (data as Job[]) ?? [], error: null };
  } catch {
    return { jobs: [], error: null };
  }
}

export async function getPublishedJobBySlug(slug: string): Promise<Job | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("jobs")
      .select("*")
      .eq("slug", slug)
      .eq("status", "open")
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return data as Job;
  } catch {
    return null;
  }
}
