// Pieces shared by the Admission Abroad Countries / Country / Guide screens
// (styles: abx-guide.css, prefix `axg-`).
import React from "react";
import { Link } from "react-router-dom";
import "./abx-guide.css";

/** Board breadcrumb: white band, 1240px inner, links but the last. */
export function AxgCrumb({ items }) {
  return (
    <nav aria-label="Breadcrumb" className="axg-crumb">
      <div className="axg-crumb-in">
        {items.map((c, i) => (
          <span key={i} className="axg-crumb-it">
            {c.to ? <Link to={c.to}>{c.label}</Link> : <span aria-current="page" className="axg-crumb-cur">{c.label}</span>}
            {c.to && <span aria-hidden="true" className="axg-crumb-sep">/</span>}
          </span>
        ))}
      </div>
    </nav>
  );
}
