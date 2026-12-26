import { useEffect, useState } from "react";
import { getAuthoringLevels, questionActionError } from "../../services/teacherQuestionService";

export default function useAuthoringLevels(enabled = true) {
  const [source, setSource] = useState({ levels: [], loading: enabled, error: "" });
  const [request, setRequest] = useState(0);
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    setSource({ levels: [], loading: true, error: "" });
    getAuthoringLevels().then(levels => {
      if (active) setSource({ levels, loading: false, error: "" });
    }, error => {
      if (active) setSource({ levels: [], loading: false, error: questionActionError(error).message });
    });
    return () => { active = false; };
  }, [enabled, request]);
  return { ...source, refresh: () => setRequest(value => value + 1) };
}
