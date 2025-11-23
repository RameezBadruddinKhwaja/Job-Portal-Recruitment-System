import { createServerSupabaseClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ATSBoard } from '@/components/ats/ats-board'

export const metadata = {
  title: 'Applicant Tracking System | Job Portal',
}

export default async function ATSPage({
  searchParams,
}: {
  searchParams: { job?: string }
}) {
  const supabase = createServerSupabaseClient()

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/auth/login')
  }

  // Get employer profile
  const { data: employer } = await supabase
    .from('employers')
    .select('id')
    .eq('user_id', user.id)
    .single()

  if (!employer) {
    redirect('/auth/signup?role=employer')
  }

  // Get employer's jobs
  const { data: jobs } = await supabase
    .from('jobs')
    .select('id, title')
    .eq('employer_id', employer.id)
    .order('created_at', { ascending: false })

  const selectedJobId = searchParams.job || jobs?.[0]?.id

  // Get applications for selected job
  const { data: applications } = selectedJobId ? await supabase
    .from('applications')
    .select(`
      *,
      job:jobs(*),
      candidate:candidates(*)
    `)
    .eq('job_id', selectedJobId)
    .order('applied_at', { ascending: false })
    : { data: null }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold">Applicant Tracking System</h1>
          <p className="text-gray-600">Manage candidates through your hiring pipeline</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <ATSBoard
          jobs={jobs || []}
          applications={applications || []}
          selectedJobId={selectedJobId}
        />
      </div>
    </div>
  )
}
