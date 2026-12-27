import React from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { reportClientBug } from '@/services/apiClient'

interface State {
  hasError: boolean
  message: string
}

export class ErrorMonitorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, message: '' }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    reportClientBug(
      window.location.pathname,
      error.name || 'ReactRenderError',
      error.message || 'Component crash',
      `${error.stack || ''}\n${info.componentStack || ''}`
    )
  }

  componentDidMount() {
    window.addEventListener('error', this.onWindowError)
    window.addEventListener('unhandledrejection', this.onUnhandledRejection)
  }

  componentWillUnmount() {
    window.removeEventListener('error', this.onWindowError)
    window.removeEventListener('unhandledrejection', this.onUnhandledRejection)
  }

  private onWindowError = (event: ErrorEvent) => {
    reportClientBug(
      window.location.pathname,
      'WindowError',
      event.message || 'Uncaught window error',
      event.error?.stack
    )
  }

  private onUnhandledRejection = (event: PromiseRejectionEvent) => {
    const reason = event.reason
    const msg = reason instanceof Error ? reason.message : String(reason || 'Unhandled promise rejection')
    reportClientBug(
      window.location.pathname,
      'UnhandledPromiseRejection',
      msg,
      reason instanceof Error ? reason.stack : undefined
    )
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-navy-950 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white dark:bg-navy-900 border border-rose-200 dark:border-rose-800 rounded-2xl p-6 text-center space-y-4 shadow-xl">
            <div className="mx-auto w-12 h-12 rounded-xl bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">Something went wrong</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              This issue has been automatically logged to the Admin Bug Monitor ({this.state.message}).
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> Reload Application
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
