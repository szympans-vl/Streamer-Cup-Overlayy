import { useEffect } from "react";
import { useOverlayState } from "../store";
import Overlay from "../components/Overlay";

export default function OverlayPage() {
  const [state] = useOverlayState();

  useEffect(() => {
    document.body.classList.add("overlay-mode");
    return () => document.body.classList.remove("overlay-mode");
  }, []);

  return <Overlay state={state} />;
}
