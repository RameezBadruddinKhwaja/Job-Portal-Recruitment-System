import { createServerSupabaseClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import { ApplyButton } from '@/components/jobs/apply-button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { MapPin, Briefcase, Clock, DollarSign, Building } from 'lucide-react'
import { formatRelativeTime, formatCurrency } from '@/lib/utils'

export async function generateMetadata({ params }: { params: { id: string } }) {
  const supabase = createServerSupabaseClient()
  const { data: job } = await supabase
    .from('jobs')
    .select('title, description')
    .eq('id', params.id)
    .single()

  return {
    title: job ? `${job.title} | Job Portal` : 'Job Not Found',
    description: job?.description?.slice(0, 160),
  }
}

export default async function JobDetailPage({ params }: { params: { id: string } }) {
  const supabase = createServerSupabaseClient()

  // Increment view count
  await supabase.rpc('increment_job_views', { job_id: params.id })

  const { data: job, error } = await supabase
    .from('jobs')
    .select(`
      *,
      employer:employers(*)
    `)
    .eq('id', params.id)
    .single()

  if (error || !job) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h1 className="text-3xl font-bold mb-2">{job.title}</h1>
                {job.employer && (
                  <div className="flex items-center gap-2 text-lg text-gray-700 mb-4">
                    <Building className="w-5 h-5" />
                    <span>{job.employer.company_name}</span>
                  </div>
                )}
                <div className="flex flex-wrap gap-2 mb-4">
                  <Badge variant="secondary">{job.job_type}</Badge>
                  <Badge variant="outline">{job.experience_level}</Badge>
                  <Badge variant="outline">{job.work_location}</Badge>
                </div>
              </div>
              <ApplyButton jobId={job.id} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-6 text-gray-600 mb-6">
              {job.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  <span>{job.location}</span>
                </div>
              )}
              {(job.salary_min || job.salary_max) && (
                <div className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  <span>
                    {job.salary_min && job.salary_max
                      ? `${formatCurrency(job.salary_min)} - ${formatCurrency(job.salary_max)}`
                      : job.salary_min
                      ? `From ${formatCurrency(job.salary_min)}`
                      : `Up to ${formatCurrency(job.salary_max || 0)}`}
                  </span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                <span>Posted {formatRelativeTime(job.created_at)}</span>
              </div>
            </div>

            <div className="prose max-w-none">
              <h2 className="text-xl font-semibold mb-3">Job Description</h2>
              <p className="text-gray-700 mb-6 whitespace-pre-line">{job.description}</p>

              {job.responsibilities && job.responsibilities.length > 0 && (
                <>
                  <h2 className="text-xl font-semibold mb-3">Responsibilities</h2>
                  <ul className="list-disc list-inside space-y-2 mb-6">
                    {job.responsibilities.map((resp, idx) => (
                      <li key={idx} className="text-gray-700">{resp}</li>
                    ))}
                  </ul>
                </>
              )}

              {job.requirements && job.requirements.length > 0 && (
                <>
                  <h2 className="text-xl font-semibold mb-3">Requirements</h2>
                  <ul className="list-disc list-inside space-y-2 mb-6">
                    {job.requirements.map((req, idx) => (
                      <li key={idx} className="text-gray-700">{req}</li>
                    ))}
                  </ul>
                </>
              )}

              {job.skills_required && job.skills_required.length > 0 && (
                <>
                  <h2 className="text-xl font-semibold mb-3">Required Skills</h2>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {job.skills_required.map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-blue-50 text-blue-700 rounded-md"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </>
              )}

              {job.benefits && job.benefits.length > 0 && (
                <>
                  <h2 className="text-xl font-semibold mb-3">Benefits</h2>
                  <ul className="list-disc list-inside space-y-2 mb-6">
                    {job.benefits.map((benefit, idx) => (
                      <li key={idx} className="text-gray-700">{benefit}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {job.employer && (
          <Card>
            <CardHeader>
              <CardTitle>About {job.employer.company_name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 mb-4">{job.employer.company_description}</p>
              <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                {job.employer.industry && (
                  <div>
                    <span className="font-medium">Industry:</span> {job.employer.industry}
                  </div>
                )}
                {job.employer.company_size && (
                  <div>
                    <span className="font-medium">Company Size:</span> {job.employer.company_size}
                  </div>
                )}
                {job.employer.location && (
                  <div>
                    <span className="font-medium">Location:</span> {job.employer.location}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
