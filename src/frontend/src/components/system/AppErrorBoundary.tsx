import React, { Component, ReactNode } from 'react';
import ProductionErrorScreen from './ProductionErrorScreen';
import { ConfigurationError } from '../../lib/errors';

interface Props {
  children: ReactNode;
  onReLogin?: () => void;
}

interface State {
  hasError: boolean;
  error: {
    code: string;
    message: string;
    userMessage: string;
  } | null;
}

export default class AppErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    // Check if it's a configuration error
    if (error instanceof ConfigurationError) {
      return {
        hasError: true,
        error: {
          code: error.code,
          message: error.message,
          userMessage: error.userMessage,
        },
      };
    }

    // Check for common error patterns
    const errorMessage = error.message || '';
    
    // Canister not found errors
    if (errorMessage.includes('Canister') && (errorMessage.includes('not found') || errorMessage.includes('does not exist'))) {
      return {
        hasError: true,
        error: {
          code: 'CANISTER_NOT_FOUND',
          message: errorMessage,
          userMessage: 'The backend service is not available. The application may not be properly deployed.',
        },
      };
    }

    // Network errors
    if (errorMessage.includes('fetch') || errorMessage.includes('network') || errorMessage.includes('timeout')) {
      return {
        hasError: true,
        error: {
          code: 'NETWORK_ERROR',
          message: errorMessage,
          userMessage: 'Unable to connect to the Internet Computer network. Please check your internet connection and try again.',
        },
      };
    }

    // Actor initialization errors
    if (errorMessage.includes('Actor') || errorMessage.includes('actor') || errorMessage.includes('canister')) {
      return {
        hasError: true,
        error: {
          code: 'ACTOR_INIT_FAILED',
          message: errorMessage,
          userMessage: 'Failed to connect to the backend service. Please refresh the page and try again.',
        },
      };
    }

    // Authentication errors
    if (errorMessage.includes('Unauthorized') || errorMessage.includes('authentication') || errorMessage.includes('auth')) {
      return {
        hasError: true,
        error: {
          code: 'AUTH_FAILED',
          message: errorMessage,
          userMessage: 'Authentication failed. Please log in again.',
        },
      };
    }

    // Generic error
    return {
      hasError: true,
      error: {
        code: 'UNKNOWN_ERROR',
        message: errorMessage,
        userMessage: 'An unexpected error occurred. Please refresh the page and try again.',
      },
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log error details for debugging
    console.error('AppErrorBoundary caught an error:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError && this.state.error) {
      return (
        <ProductionErrorScreen
          error={this.state.error}
          onRetry={this.handleRetry}
          onReLogin={this.props.onReLogin}
        />
      );
    }

    return this.props.children;
  }
}
