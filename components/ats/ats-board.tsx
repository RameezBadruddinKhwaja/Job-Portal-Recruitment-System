'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { supabase } from '@/lib/supabase/client'
import { formatRelativeTime } from '@/lib/utils'
import type { Application, Job, Candidate, ApplicationStatus } from '@/types'

interface ATSBoardProps {
  jobs: { id: string; title: string }[]
  applications: (Application & { job?: Job; candidate?: Candidate })[]
  selectedJobId?: string
}

const STATUSES: ApplicationStatus[] = [
  'applied',
  'screening',
  'shortlisted',
  'interview',
  'offer',
  'hired',
  'rejected',
]

const STATUS_LABELS: Record<ApplicationStatus, string> = {
  applied: 'Applied',
  screening: 'Screening',
  shortlisted: 'Shortlisted',
  interview: 'Interview',
  offer: 'Offer',
  hired: 'Hired',
  rejected: 'Rejected',
}

const STATUS_COLORS: Record<ApplicationStatus, string> = {
  applied: 'bg-blue-50 border-blue-200',
  screening: 'bg-yellow-50 border-yellow-200',
  shortlisted: 'bg-purple-50 border-purple-200',
  interview: 'bg-indigo-50 border-indigo-200',
  offer: 'bg-green-50 border-green-200',
  hired: 'bg-emerald-50 border-emerald-200',
  rejected: 'bg-red-50 border-red-200',
}

export function ATSBoard({ jobs, applications, selectedJobId }: ATSBoardProps) {
  const router = useRouter()
  const [updating, setUpdating] = useState<string | null>(null)

  const handleJobChange = (jobId: string) => {
    router.push(`/ats?job=${jobId}`)
  }

  const handleStatusChange = async (applicationId: string, newStatus: ApplicationStatus) => {
    setUpdating(applicationId)

    try {
      const { error } = await supabase
        .from('applications')
        .update({ status: newStatus })
        .eq('id', applicationId)

      if (error) throw error

      router.refresh()
    } catch (error) {
      console.error('Error updating application:', error)
      alert('Failed to update application status')
    } finally {
      setUpdating(null)
    }
  }

  // Group applications by status
  const applicationsByStatus = STATUSES.reduce((acc, status) => {
    acc[status] = applications.filter(app => app.status === status)
    return acc
  }, {} as Record<ApplicationStatus, typeof applications>)

  return (
    <div className="space-y-6">
      {/* Job Selector */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium">Select Job:</label>
            <Select value={selectedJobId} onValueChange={handleJobChange}>
              <SelectTrigger className="max-w-md">
                <SelectValue placeholder="Select a job" />
              </SelectTrigger>
              <SelectContent>
                {jobs.map((job) => (
                  <SelectItem key={job.id} value={job.id}>
                    {job.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="ml-auto text-sm text-gray-600">
              {applications.length} total applications
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Kanban Board */}
      <div className="grid grid-cols-7 gap-4 overflow-x-auto pb-4">
        {STATUSES.map((status) => {
          const apps = applicationsByStatus[status]
          return (
            <div key={status} className="min-w-[250px]">
              <Card className={STATUS_COLORS[status]}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium flex items-center justify-between">
                    <span>{STATUS_LABELS[status]}</span>
                    <Badge variant="secondary">{apps.length}</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {apps.map((application) => (
                    <Card key={application.id} className="bg-white">
                      <CardContent className="p-4">
                        <div className="space-y-2">
                          <div>
                            <p className="font-medium">
                              {application.candidate?.full_name || 'Unknown'}
                            </p>
                            <p className="text-xs text-gray-600">
                              {application.candidate?.title}
                            </p>
                          </div>

                          {application.ai_score && (
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gray-600">AI Score:</span>
                              <Badge variant={application.ai_score >= 80 ? 'default' : 'secondary'}>
                                {application.ai_score}%
                              </Badge>
                            </div>
                          )}

                          {application.candidate?.skills && (
                            <div className="flex flex-wrap gap-1">
                              {application.candidate.skills.slice(0, 3).map((skill, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="text-xs text-gray-500">
                            Applied {formatRelativeTime(application.applied_at)}
                          </div>

                          <Select
                            value={application.status}
                            onValueChange={(value) => handleStatusChange(application.id, value as ApplicationStatus)}
                            disabled={updating === application.id}
                          >
                            <SelectTrigger className="w-full h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {STATUSES.map((s) => (
                                <SelectItem key={s} value={s}>
                                  {STATUS_LABELS[s]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </CardContent>
              </Card>
            </div>
          )
        })}
      </div>
    </div>
  )
}
