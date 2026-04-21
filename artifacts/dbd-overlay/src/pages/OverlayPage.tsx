import { useEffect } from "react";
import { useOverlayStore, getOrCreateToken } from "../store";
import Overlay from "../components/Overlay";

export default function OverlayPage() {
  const token = getOrCreateToken();
  const { state } = useOverlayStore(token, { pollMs: 1000, readOnly: true });

  useEffect(() => {
    document.body.classList.add("overlay-mode");
    return () => document.body.classList.remove("overlay-mode");
  }, []);

  return <Overlay state={state} />;
}
