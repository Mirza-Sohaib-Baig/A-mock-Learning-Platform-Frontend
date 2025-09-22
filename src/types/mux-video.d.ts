declare namespace JSX {
  interface IntrinsicElements {
    'mux-video': {
      'playback-id'?: string;
      controls?: boolean;
      autoplay?: boolean;
      muted?: boolean;
      className?: string;
      title?: string;
      style?: React.CSSProperties;
    };
  }
}
