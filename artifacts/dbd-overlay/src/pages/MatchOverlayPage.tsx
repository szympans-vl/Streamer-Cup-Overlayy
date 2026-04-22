import { useEffect } from "react";
import { useOverlayStore, getOrCreateToken } from "../store";
import MatchOverlay from "../components/MatchOverlay";

export default function MatchOverlayPage() {
  const token = getOrCreateToken();
  const { state } = useOverlayStore(token, { pollMs: 1000, readOnly: true });

  useEffect(() => {
    document.body.classList.add("overlay-mode");
    return () => document.body.classList.remove("overlay-mode");
  }, []);

  return (
    <div className="stage" style={{ background: "transparent" }}>
      <MatchOverlay state={state} />
    </div>
  );
}
