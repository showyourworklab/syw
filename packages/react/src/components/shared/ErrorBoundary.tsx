import { Component } from 'react'
import type { ReactNode } from 'react'

interface ErrorBoundaryProps {
	// Shown instead of the children when they fail to render
	fallback?: ReactNode
	// Tries the children again when this changes
	resetKey?: unknown
	children: ReactNode
}

interface ErrorBoundaryState {
	hasError: boolean
	resetKey: unknown
}

// Keeps an error in one part of the component from unmounting the rest of it
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
	state: ErrorBoundaryState = { hasError: false, resetKey: this.props.resetKey }

	static getDerivedStateFromError() {
		return { hasError: true }
	}

	static getDerivedStateFromProps({ resetKey }: ErrorBoundaryProps, state: ErrorBoundaryState) {
		return resetKey !== state.resetKey ? { hasError: false, resetKey } : null
	}

	componentDidCatch(error: Error) {
		console.error(error)
	}

	render() {
		return this.state.hasError ? this.props.fallback ?? null : this.props.children
	}
}

export default ErrorBoundary
