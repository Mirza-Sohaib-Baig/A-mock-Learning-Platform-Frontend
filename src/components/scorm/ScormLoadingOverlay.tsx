interface ScormLoadingOverlayProps {
  visible: boolean;
}

export default function ScormLoadingOverlay({ visible }: ScormLoadingOverlayProps) {
  if (!visible) return null;

  return (
    <div className="scorm-loading-overlay">
      <div className="spinner" />
      <div className="loading-text">Loading SCORM Content...</div>
    </div>
  );
}




