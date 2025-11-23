import Link from 'next/link'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatRelativeTime } from '@/lib/utils'
import { Briefcase, MapPin, Clock, DollarSign } from 'lucide-react'
import type { Job, Employer } from '@/types'

interface JobCardProps {
  job: Job & { employer?: Employer }
}

export function JobCard({ job }: JobCardProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <Link href={`/jobs/${job.id}`} className="group">
              <h3 className="text-xl font-semibold mb-2 group-hover:text-blue-600 transition-colors">
                {job.title}
              </h3>
            </Link>
            {job.employer && (
              <p className="text-gray-600 font-medium mb-2">{job.employer.company_name}</p>
            )}
            <div className="flex flex-wrap gap-2 mb-3">
              <Badge variant="secondary">{job.job_type}</Badge>
              <Badge variant="outline">{job.experience_level}</Badge>
              <Badge variant="outline">{job.work_location}</Badge>
            </div>
          </div>
        </div>

        <p className="text-gray-600 mb-4 line-clamp-2">{job.description}</p>

        <div className="flex flex-wrap gap-4 text-sm text-gray-500">
          {job.location && (
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              <span>{job.location}</span>
            </div>
          )}
          {(job.salary_min || job.salary_max) && (
            <div className="flex items-center gap-1">
              <DollarSign className="w-4 h-4" />
              <span>
                {job.salary_min && job.salary_max
                  ? `$${job.salary_min.toLocaleString()} - $${job.salary_max.toLocaleString()}`
                  : job.salary_min
                  ? `From $${job.salary_min.toLocaleString()}`
                  : `Up to $${job.salary_max?.toLocaleString()}`}
              </span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{formatRelativeTime(job.created_at)}</span>
          </div>
        </div>

        {job.skills_required && job.skills_required.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {job.skills_required.slice(0, 5).map((skill, idx) => (
              <span
                key={idx}
                className="px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs"
              >
                {skill}
              </span>
            ))}
            {job.skills_required.length > 5 && (
              <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                +{job.skills_required.length - 5} more
              </span>
            )}
          </div>
        )}
      </CardContent>
      <CardFooter className="border-t pt-4">
        <div className="flex items-center justify-between w-full">
          <div className="text-sm text-gray-500">
            {job.applications_count} applicants
          </div>
          <Link href={`/jobs/${job.id}`}>
            <Button>View Details</Button>
          </Link>
        </div>
      </CardFooter>
    </Card>
  )
}
