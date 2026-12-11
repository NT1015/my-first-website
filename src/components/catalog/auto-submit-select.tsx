"use client";

import type { ComponentProps } from "react";

/** A select that submits its form on change (the form still works without JavaScript via the submit button). */
export function AutoSubmitSelect(props: ComponentProps<"select">) {
  return <select {...props} onChange={(e) => e.currentTarget.form?.requestSubmit()} />;
}
