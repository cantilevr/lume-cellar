"use client";

import { useEffect, useState } from "react";

function BrowserFailure() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (mounted) throw new Error("A failure in the browser, for the tests");
  return null;
}

export { BrowserFailure };
