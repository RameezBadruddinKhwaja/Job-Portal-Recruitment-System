import { createServerSupabaseClient } from '@/lib/supabase/server'
import { JobCard } from '@/components/jobs/job-card'
import { JobFilters } from '@/components/jobs/job-filters'
import { Suspense } from 'react'

export const metadata = {
  title: 'Browse Jobs | Job Portal',
  description: 'Find your next career opportunity',
}

export default async function JobsPage({
  searchParams,
}: {
  searchParams: { [key: string]: string | string[] | undefined }
}) {
  const supabase = createServerSupabaseClient()

  // Build query based on search params
  let query = supabase
    .from('jobs')
    .select(`
      *,
      employer:employers(*)
    `)
    .eq('is_active', true)
    .order('created_at', { ascending: false })

  // Apply filters
  if (searchParams.query) {
    query = query.or(`title.ilike.%${searchParams.query}%,description.ilike.%${searchParams.query}%`)
  }

  if (searchParams.job_type) {
    query = query.eq('job_type', searchParams.job_type)
  }

  if (searchParams.experience_level) {
    query = query.eq('experience_level', searchParams.experience_level)
  }

  if (searchParams.work_location) {
    query = query.eq('work_location', searchParams.work_location)
  }

  if (searchParams.location) {
    query = query.ilike('location', `%${searchParams.location}%`)
  }

  const { data: jobs, error } = await query

  if (error) {
    console.error('Error fetching jobs:', error)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Find Jobs</h1>
            <div className="text-sm text-gray-600">
              {jobs?.length || 0} jobs found
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <aside className="lg:col-span-1">
            <Suspense fallback={<div>Loading filters...</div>}>
              <JobFilters />
            </Suspense>
          </aside>

          {/* Job Listings */}
          <main className="lg:col-span-3">
            <div className="space-y-4">
              {jobs && jobs.length > 0 ? (
                jobs.map((job) => <JobCard key={job.id} job={job} />)
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-600">No jobs found matching your criteria</p>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
