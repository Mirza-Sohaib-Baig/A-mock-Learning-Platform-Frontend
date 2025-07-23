import styles from "./content-display.module.css";

interface ContentDisplayProps {
  content: string;
  className?: string;
}

export function ContentDisplay({
  content,
  className = "",
}: ContentDisplayProps) {
  return (
    <div className={`${styles.contentDisplay} ${className}`}>
      <div className={styles.contentWrapper}>
        <div
          className={styles.editorContainer}
          dangerouslySetInnerHTML={{ __html: content }}
        />
      </div>
    </div>
  );
}
