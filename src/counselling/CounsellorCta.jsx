// src/counselling/CounsellorCta.jsx
//
// The ONE behaviour behind every generic "Talk to a counsellor" control on
// the counselling and admission pages (COUNSELLING_FLOW_PLAN.md decision D4).
//
// Before this, the same words did two different things depending on which
// page you were on: some opened AdmissionHelpModal (a call-back lead), some
// linked to /counselling/counsellors — which, while no counsellor is
// approved, is an empty directory. Now:
//
//   * counsellors are live  → go to the directory, where the visitor can
//     book a real session;
//   * none are live yet     → open the lead form, so the enquiry still
//     reaches a person instead of a dead end.
//
// `live` comes from useCounsellorsLive (public stats), and null — still
// loading — is treated as "not live", per that hook's fail-closed rule.
//
// Deliberately NOT used for "Request brochure" / "Get admission help": those
// ask about one institution and are leads whatever the directory holds.
//
// `as` preserves the element each call site already rendered ("link" for an
// <a>, "button" for a <button>) so no page's styling changes; the lead
// modal is always a button underneath, because it opens a dialog.

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdmissionHelpModal from "./AdmissionHelpModal";
import useCounsellorsLive from "./useCounsellorsLive";
import { DIRECTORY_PATH } from "./useCounsellorCtaAction";

export default function CounsellorCta({
  as = "button",
  className,
  children,
  title = "Talk to a counsellor",
  subtitle = "Share your details and a ShikshaCom counsellor will call you back.",
  domain = "india",
  defaultCountry,
}) {
  const { live } = useCounsellorsLive();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const control = live && as === "link" ? (
    <Link className={className} to={DIRECTORY_PATH}>{children}</Link>
  ) : (
    <button
      type="button"
      className={className}
      onClick={() => (live ? navigate(DIRECTORY_PATH) : setOpen(true))}
    >
      {children}
    </button>
  );

  return (
    <>
      {control}
      {!live && (
        <AdmissionHelpModal
          open={open}
          onClose={() => setOpen(false)}
          title={title}
          subtitle={subtitle}
          domain={domain}
          defaultCountry={defaultCountry}
        />
      )}
    </>
  );
}
