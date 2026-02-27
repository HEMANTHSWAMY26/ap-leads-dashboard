import { supabase } from '../lib/supabase';

// This forces the page to always fetch fresh data when you refresh
export const dynamic = 'force-dynamic';

export default async function Home() {
  // 1. Fetch the leads from your Supabase vault
  const { data: leads, error } = await supabase
    .from('ap_leads')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error("Error fetching leads:", error);
  }

  // 2. Display them in a clean, dark-mode table
  return (
    <main className="p-8 bg-gray-900 min-h-screen text-white font-sans">
      <h1 className="text-3xl font-bold mb-6">AP Job Leads (Trial)</h1>
      
      <div className="overflow-x-auto shadow-lg rounded-lg border border-gray-700">
        <table className="min-w-full bg-gray-800 text-sm">
          <thead className="bg-gray-700 text-gray-300">
            <tr>
              <th className="py-4 px-6 text-left font-semibold">Company</th>
              <th className="py-4 px-6 text-left font-semibold">Job Title</th>
              <th className="py-4 px-6 text-left font-semibold">Location</th>
              <th className="py-4 px-6 text-left font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {!leads || leads.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-gray-400">
                  No jobs yet. Waiting for Apify to send data...
                </td>
              </tr>
            ) : (
              leads.map((lead) => (
                <tr key={lead.id} className="border-b border-gray-700 hover:bg-gray-750 transition-colors">
                  <td className="py-4 px-6 font-medium">{lead.company_name}</td>
                  <td className="py-4 px-6 text-gray-300">{lead.job_title}</td>
                  <td className="py-4 px-6 text-gray-400">{lead.location}</td>
                  <td className="py-4 px-6">
                    <a 
                      href={lead.job_url} 
                      target="_blank" 
                      className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-md transition-colors"
                    >
                      View Job
                    </a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}