interface ScormHeaderProps {
  title: string;
  scormVersion: '1.2' | '2004';
}

export default function ScormHeader({ title, scormVersion }: ScormHeaderProps) {
  return (
    <header className="scorm-header">
      <h1>{title}</h1>
      <span className="scorm-version">SCORM {scormVersion}</span>
    </header>
  );
}




