import { NextResponse } from 'next/server';
import { supabase } from '../../../lib/supabase';

// We tell TypeScript exactly what the Apify data will look like
interface ApifyJob {
  companyName?: string;
  company?: string;
  title?: string;
  positionName?: string;
  description?: string;
  location?: string;
  url: string;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const datasetId = body.resource?.defaultDatasetId;

    if (!datasetId) {
        return NextResponse.json({ error: "No dataset ID found" }, { status: 400 });
    }

    const apifyRes = await fetch(`https://api.apify.com/v2/datasets/${datasetId}/items`);
    const rawJobs = await apifyRes.json();

    // Notice we replaced 'any' with 'ApifyJob' here!
    const cleanJobs = rawJobs.map((job: ApifyJob) => ({
        company_name: job.companyName || job.company || "Unknown Company",
        job_title: job.title || job.positionName || "AP Role",
        job_description: job.description || "",
        location: job.location || "US",
        job_url: job.url,
        source: "Apify Trial"
    })).filter((job: { job_url: string }) => job.job_url); 

    const { error } = await supabase
        .from('ap_leads')
        .upsert(cleanJobs, { onConflict: 'job_url' });

    if (error) {
        console.error("Supabase Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: `Success! Caught ${cleanJobs.length} jobs.` }, { status: 200 });

  } catch (error) {
    console.error("System Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}