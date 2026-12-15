"use client";

import { CircleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { reportBrowserError } from "@/platform/observability/sentry-init";
import { Button } from "@/ui/button";
import { PageHead } from "@/ui/page-head";
import { PageMessage } from "@/ui/page-message";

type Props = {
  error: unknown;
  retry: () => void;
};

/** The error page, for error.tsx and global-error.tsx. */
function ErrorMessage({ error, retry }: Props) {
  const t = useTranslations();
  useEffect(() => {
    void reportBrowserError(error);
  }, [error]);
  return (
    <>
      <PageHead title={t("errorTitle")} noindex />
      <PageMessage
        icon={<CircleAlert />}
        title={t("errorTitle")}
        description={t("errorBody")}
        action={<Button onClick={retry}>{t("tryAgain")}</Button>}
      />
    </>
  );
}

export { ErrorMessage };
