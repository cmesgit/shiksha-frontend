// One line, used wherever the directory is empty or ends: the way in for a
// counsellor who wants to join (decision D6). See JoinCounsellorPage.jsx.
import React from "react";
import { Link } from "react-router-dom";

export default function JoinCounsellorLink({ style }) {
  return (
    <p className="sc-lede" style={{ marginTop: 16, ...style }}>
      Are you a career counsellor?{" "}
      <Link to="/counselling/join" style={{ fontWeight: 700 }}>Apply to join ShikshaCom →</Link>
    </p>
  );
}
