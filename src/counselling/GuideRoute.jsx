// /counselling/guides/:slug — the board's own guide when the board has one
// (its eleven slugs, plus the old names its mapSlug() redirects), otherwise
// the CMS reader. Admission Abroad / Admission India still link the CMS's
// `study-abroad` / `study-in-india` guides, whose reader matches the
// Admission Abroad board, so those must keep reaching GuidePage.
// (`study-in-india` is in the board's mapSlug table, so it is excluded here:
// mapping it would hijack Admission India's "India admissions guide" link.)
import React, { Suspense, lazy } from "react";
import { Navigate, useParams } from "react-router-dom";
import BoardGuidePage from "./BoardGuidePage";
import { BOARD_GUIDES, mapSlug } from "./boardGuides";

const CmsGuidePage = lazy(() => import("./GuidePage"));
const CMS_ONLY = new Set(["study-in-india", "study-abroad"]);

export default function GuideRoute() {
  const { slug } = useParams();
  const gd = CMS_ONLY.has(slug) ? null : BOARD_GUIDES.find((g) => g.slug === mapSlug(slug));
  if (gd && gd.slug !== slug) return <Navigate to={`/counselling/guides/${gd.slug}`} replace />;
  if (gd) return <BoardGuidePage gd={gd} />;
  return <Suspense fallback={null}><CmsGuidePage /></Suspense>;
}
