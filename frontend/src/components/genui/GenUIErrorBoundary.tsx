"use client";

import React, { Component } from "react";

export class GenUIErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
          Ralahami couldn’t render one interactive card cleanly — check the text explanation above.
        </div>
      );
    }
    return this.props.children;
  }
}

