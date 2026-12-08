// src/counselling/useCounsellorCtaAction.js
//
// The click handler behind a generic "Talk to a counsellor" button on a page
// that already owns its own AdmissionHelpModal. See CounsellorCta.jsx for
// the rule (decision D4): directory when counsellors are live, the lead
// form when none are. Kept out of CounsellorCta.jsx so that file exports
// only a component (react-refresh/only-export-components).

import { useNavigate } from "react-router-dom";
import useCounsellorsLive from "./useCounsellorsLive";

export const DIRECTORY_PATH = "/counselling/counsellors";

export default function useCounsellorCtaAction(openModal) {
  const { live } = useCounsellorsLive();
  const navigate = useNavigate();
  return () => (live ? navigate(DIRECTORY_PATH) : openModal());
}
