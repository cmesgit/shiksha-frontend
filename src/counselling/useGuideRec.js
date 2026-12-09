// The board's "Recommended for you" guide picks (its recIn / recAb), keyed
// off the signed-in learner's saved class level. Signed out, or no profile
// yet: nothing is recommended, as on the board with an empty profile.
import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { getIntake } from "../api/counselling";
import { LEVELS } from "./wizardSteps";
import { recommendedFor } from "./boardGuides";

export default function useGuideRec() {
  const { isAuthenticated } = useAuth();
  const [level, setLevel] = useState("");
  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let live = true;
    getIntake().then((d) => {
      if (!live || !d) return;
      setLevel((LEVELS.find(([k]) => k === (d.level || d.effective_level)) || [])[1] || "");
    }).catch(() => {});
    return () => { live = false; };
  }, [isAuthenticated]);
  return recommendedFor(level);
}
