import { ExternalLink } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { resolvePublicMediaUrl, type TeamMember } from '@/services/aboutCmsApi'

export function TeamMemberCard({ member }: { member: TeamMember }) {
  const imageUrl = resolvePublicMediaUrl(member.profileImageUrl)
  const initials = member.fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0]?.toUpperCase() ?? '')
    .join('')

  return (
    <Card className="flex flex-col card-hover">
      <CardHeader className="flex-row items-center gap-4 pb-3">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={member.fullName}
            className="w-16 h-16 rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
          />
        ) : (
          <div className="w-16 h-16 rounded-2xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold text-lg shrink-0 border border-teal-100 dark:border-teal-800">
            {initials || 'MT'}
          </div>
        )}
        <div className="min-w-0">
          <CardTitle className="text-base truncate">{member.fullName}</CardTitle>
          <CardDescription className="text-xs font-medium text-teal-600 dark:text-teal-400">
            {member.roleTitle}
          </CardDescription>
          {member.department && (
            <Badge variant="neutral" className="mt-1.5">
              {member.department}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between gap-4 pt-0">
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{member.bio}</p>
        {member.linkedinUrl && (
          <a
            href={member.linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline w-fit"
          >
            LinkedIn Profile
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        )}
      </CardContent>
    </Card>
  )
}
