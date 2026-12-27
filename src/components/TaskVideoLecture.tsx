import React, { useEffect, useState } from 'react'
import { Check, CheckCircle2, Copy, Film, PlayCircle, Video } from 'lucide-react'
import { getTaskLectureMeta } from '@/data/courseVideoLectures'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

interface TaskVideoLectureProps {
  courseSlug?: string | null
  taskCode?: string | null
  taskTitle?: string | null
}

export function TaskVideoLecture({ courseSlug, taskCode, taskTitle }: TaskVideoLectureProps) {
  const meta = getTaskLectureMeta(courseSlug, taskCode)
  const [videoMissing, setVideoMissing] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setVideoMissing(false)
    setCopied(false)
  }, [meta.videoUrl])

  const handleCopyPath = async () => {
    try {
      await navigator.clipboard.writeText(meta.expectedFilePath)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <Card className="border-sky-200 dark:border-sky-900">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Video className="w-4 h-4 text-sky-600" />
              Video Lecture — Task {meta.taskNumber}: {meta.lectureTitle}
            </CardTitle>
            <CardDescription className="mt-1">
              {meta.domainLabel} · Suggested length: {meta.suggestedDuration}
              {taskTitle ? ` · Matched to "${taskTitle}"` : ''}
            </CardDescription>
          </div>
          <Badge variant={videoMissing ? 'warning' : 'success'}>
            {videoMissing ? 'Recording Pending' : 'Lecture Ready'}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {!videoMissing ? (
          <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-950">
            <video
              key={meta.videoUrl}
              controls
              preload="metadata"
              playsInline
              onError={() => setVideoMissing(true)}
              className="w-full aspect-video bg-slate-950"
              src={meta.videoUrl}
            >
              Your browser does not support HTML5 video playback.
            </video>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-sky-300 dark:border-sky-800 bg-sky-50/50 dark:bg-sky-950/25 p-5 space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-sky-100 dark:bg-sky-900/50 flex items-center justify-center shrink-0">
                <Film className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              </div>
              <div className="space-y-1 text-sm">
                <p className="font-semibold text-slate-900 dark:text-slate-100">
                  Full narrated lecture video hasn&apos;t been added yet
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  Export or record an MP4 lecture ({meta.suggestedDuration}, 720p/1080p) and save it to the path below. It will automatically play right here on refresh.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-2">
              <code className="text-xs font-mono text-sky-700 dark:text-sky-300 break-all flex-1">
                {meta.expectedFilePath}
              </code>
              <Button type="button" size="sm" variant="outline" onClick={handleCopyPath}>
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy Path'}
              </Button>
            </div>
          </div>
        )}

        <div className="rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 text-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <PlayCircle className="w-3.5 h-3.5 text-sky-600" /> What This Lecture Covers
          </p>
          <ul className="space-y-1.5 text-slate-700 dark:text-slate-200">
            {meta.keyPoints.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
          <p className="text-xs text-slate-500 dark:text-slate-400 pt-1">
            <strong>Walkthrough Demo:</strong> {meta.demoHint}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
