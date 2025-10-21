'use client';

import { useScormApi } from '@/hooks/scorm/useScormApi';
import { ScormLaunchResponse } from '@/lib/scorm/scorm-types';
import React, { useEffect, useRef, useState } from 'react';
import ScormHeader from './ScormHeader';
import ScormLoadingOverlay from './ScormLoadingOverlay';

interface ScormPlayerProps {
  sessionData: ScormLaunchResponse;
  authToken: string;
  debugMode?: boolean;
}

export default function ScormPlayer({ sessionData, authToken, debugMode = false }: ScormPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [loading, setLoading] = useState(true);
  const [userInteracted, setUserInteracted] = useState(false);

  // Add HTML5 preference parameter to launch URL if not already present
  const launchUrl = React.useMemo(() => {
    try {
      const url = new URL(sessionData.launchUrl);
      // Add common HTML5 preference parameters
      if (!url.searchParams.has('format')) {
        url.searchParams.set('format', 'html5');
      }
      if (!url.searchParams.has('preferHtml5')) {
        url.searchParams.set('preferHtml5', 'true');
      }
      return url.toString();
    } catch (error) {
      // If URL parsing fails, return original
      console.warn('[SCORM] Could not parse launch URL, using original:', error);
      return sessionData.launchUrl;
    }
  }, [sessionData.launchUrl]);

  // Initialize SCORM API
  useScormApi({
    apiUrl: sessionData.apiUrl,
    sessionId: sessionData.sessionId,
    courseId: sessionData.parameters.courseId,
    scoId: sessionData.parameters.scoId,
    userId: sessionData.parameters.userId,
    scormVersion: sessionData.scormVersion,
    authToken: authToken,
    debugMode: debugMode,
  });

  useEffect(() => {
    // Handle iframe load
    const iframe = iframeRef.current;
    if (iframe) {
      const handleLoad = () => {
        setTimeout(() => {
          setLoading(false);
        }, 500);

        // Auto-select HTML5 option if the selection screen appears
        setTimeout(() => {
          try {
            const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document;
            if (iframeDoc) {
              // Try to find and click the HTML5 button/link
              // Common selectors for HTML5 selection in SCORM packages
              const html5Selectors = [
                'a[href*="html5"]',
                'button[onclick*="html5"]',
                'div[onclick*="html5"]',
                'area[href*="html5"]',
                'map area:first-child', // Often HTML5 is the first option
                '[id*="html5"]',
                '[class*="html5"]',
                'a:first-of-type', // First link is usually HTML5
                'area:first-of-type' // First area in map
              ];

              let html5Element = null;
              for (const selector of html5Selectors) {
                html5Element = iframeDoc.querySelector(selector);
                if (html5Element) {
                  console.log('[SCORM] Found HTML5 element with selector:', selector);
                  break;
                }
              }

              if (html5Element) {
                console.log('[SCORM] Auto-clicking HTML5 option');
                // Simulate click
                if (html5Element instanceof HTMLElement) {
                  html5Element.click();
                } else if (html5Element instanceof HTMLAreaElement) {
                  // For image maps, simulate click
                  const clickEvent = new MouseEvent('click', {
                    view: iframe.contentWindow,
                    bubbles: true,
                    cancelable: true
                  });
                  html5Element.dispatchEvent(clickEvent);
                  
                  // Also try navigating directly
                  if (html5Element.href) {
                    iframe.contentWindow!.location.href = html5Element.href;
                  }
                }
              } else {
                console.log('[SCORM] Could not find HTML5 selection element - user must select manually');
              }
            }
          } catch (error) {
            // Cross-origin or other errors are expected and safe to ignore
            console.log('[SCORM] Could not auto-select HTML5 (cross-origin or other restriction)');
          }
        }, 1500); // Wait 1.5 seconds for the selection screen to render
      };

      iframe.addEventListener('load', handleLoad);

      // Timeout fallback
      const timeout = setTimeout(() => {
        setLoading(false);
      }, 10000);

      return () => {
        iframe.removeEventListener('load', handleLoad);
        clearTimeout(timeout);
      };
    }
  }, []);

  // Handle window unload
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      try {
        if (sessionData.scormVersion === '1.2' && window.API) {
          window.API.LMSFinish('');
        } else if (sessionData.scormVersion === '2004' && window.API_1484_11) {
          window.API_1484_11.Terminate('');
        }
      } catch (error) {
        console.error('[SCORM] Error terminating session', error);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [sessionData.scormVersion]);

  // Handle user interaction to enable autoplay
  const handleStartClick = () => {
    setUserInteracted(true);
    // Try to resume any paused media in the iframe
    try {
      const iframe = iframeRef.current;
      if (iframe && iframe.contentWindow) {
        // Send a message to the iframe to trigger any paused media
        iframe.contentWindow.postMessage({ action: 'userInteracted' }, '*');
      }
    } catch (error) {
      console.warn('[SCORM] Could not communicate with iframe:', error);
    }
  };

  return (
    <div className="scorm-player-container">
      <ScormLoadingOverlay visible={loading} />

      <ScormHeader
        title={sessionData.scoTitle}
        scormVersion={sessionData.scormVersion}
      />

      {/* Fixed-size responsive iframe wrapper */}
      <div style={{ 
        position: 'relative', 
        width: '100%',
        height: 'clamp(400px, 60vh, 700px)', // Responsive height: min 400px, ideal 60vh, max 700px
        backgroundColor: '#000'
      }}>
        <iframe
          ref={iframeRef}
          src={launchUrl}
          allow="autoplay; fullscreen; microphone; camera; accelerometer; gyroscope; magnetometer"
          allowFullScreen
          title={sessionData.scoTitle}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals allow-presentation"
          style={{
            width: '100%',
            height: '100%',
            border: 'none'
          }}
        />

        {/* Click-to-start overlay - covers exactly the iframe */}
        {!loading && !userInteracted && (
          <div 
            onClick={handleStartClick}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              zIndex: 1000,
              color: 'white',
              fontSize: '18px',
              fontWeight: 'bold',
              flexDirection: 'column',
              gap: '16px',
              padding: '20px',
              textAlign: 'center'
            }}
          >
            <svg 
              width="64" 
              height="64" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="10" />
              <polygon points="10 8 16 12 10 16 10 8" fill="currentColor" />
            </svg>
            <div>Click to Start</div>
          </div>
        )}
      </div>

      {debugMode && <div id="scorm-debug-panel" />}
    </div>
  );
}

