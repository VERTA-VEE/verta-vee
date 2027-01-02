import { Component } from 'react';
import { StateView } from './ui.jsx';

// If a page breaks, the student sees this instead of a blank screen. Moving to another page clears it.
// React only offers this as a class.
export default class ErrorBoundary extends Component {
  state = { broken: false, page: this.props.page };

  static getDerivedStateFromError() { return { broken: true }; }

  static getDerivedStateFromProps({ page }, state) {
    return page === state.page ? null : { broken: false, page };
  }

  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <main className="page">
        <StateView title="Something went wrong" text="This page stopped working. Your account and your result are safe." actionLabel="Try again" onAction={() => window.location.reload()} />
      </main>
    );
  }
}
