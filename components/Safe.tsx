"use client";
import { Component, type ReactNode } from "react";

/** If a piece fails (an image that does not load, a browser without 3D), only that piece is left out. */
export class Safe extends Component<{ children: ReactNode; onFail?: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail?.(); }
  render() { return this.state.failed ? null : this.props.children; }
}
