"use client";

import { Header, HeaderTitle } from "@/app/(dashboard)/_components/header";
import { useResponseScores, useQuestionsWithAnswers } from "@/hooks/use-rq-resilience-learner";
import { Loader2 } from "lucide-react";
import { useParams, useSearchParams } from "next/navigation";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { httpClient } from "@/config/http-client";

// Section color mapping based on the SVG
// Map API section names to display names, colors, and icons
const SECTION_CONFIG: Record<
  string,
  { displayName: string; color: string; order: number; icon: string }
> = {
  "Voice & Contribution": {
    displayName: "Voice & Contribution",
    color: "#6CE5E8", // Light cyan
    order: 1,
    icon: "/Voice-&-Contribution.svg",
  },
  "Clarity & Expectations": {
    displayName: "Clarity & Expectations",
    color: "#41B8D5", // Blue
    order: 2,
    icon: "/Clarity-&-Expectation.svg",
  },
  "Support & Belonging": {
    displayName: "Respect & Inclusion",
    color: "#2D8BBA", // Darker blue
    order: 3,
    icon: "/Respect-&-Inclusion.svg",
  },
  "Growth Mindset & Learning": {
    displayName: "Feedback & Growth",
    color: "#506E9A", // Blue-gray
    order: 4,
    icon: "/Feedback-&-Growth.svg",
  },
  "Trust & Accountability": {
    displayName: "Trust & Accountability",
    color: "#635A92", // Purple
    order: 5,
    icon: "/Truth-&-Accountability.svg",
  },
  "Adaptability & Support": {
    displayName: "Adaptability & Support",
    color: "#7E468A", // Dark purple
    order: 6,
    icon: "/Adaptability-&-Support.svg",
  },
  "Emotional Regulation": {
    displayName: "Meaning & Motivation",
    color: "#942270", // Dark pink
    order: 7,
    icon: "/Meaning-&-Motivation.svg",
  },
  "Problem-Solving & Initiative": {
    displayName: "Problem Solving & Confidence",
    color: "#C12862", // Red/pink
    order: 8,
    icon: "/Problem-Solving-&-Confidence.svg",
  },
};

// Donut Chart Component
function DonutChart({
  sections,
  onSectionClick,
}: {
  sections: Array<{
    apiName: string;
    displayName: string;
    color: string;
    percentage: number;
    icon: string;
  }>;
  onSectionClick?: (section: typeof sections[0]) => void;
}) {
  const [hoveredSection, setHoveredSection] = useState<string | null>(null);
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });

  const size = 700; // Bigger graph
  const centerX = size / 2;
  const centerY = size / 2;
  const radius = 280; // Bigger radius
  const innerRadius = 140; // Thicker donut - smaller inner radius

  // Normalize percentages to ensure they add up to 100% for visualization
  const totalPercentage = sections.reduce(
    (sum, section) => sum + (section.percentage || 0),
    0
  );
  const normalizedSections = sections.map((section) => ({
    ...section,
    normalizedPercentage:
      totalPercentage > 0
        ? (section.percentage || 0) / totalPercentage
        : 1 / sections.length,
  }));

  // Calculate arcs for each section - use percentage-based segments
  // Each section's angle is proportional to its percentage
  let currentAngle = -90; // Start at top (12 o'clock)

  const arcs = normalizedSections.map((section) => {
    // Use percentage-based angle - each section gets space proportional to its score
    const angle = section.normalizedPercentage * 360;
    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;

    // Convert angles to radians
    const startAngleRad = (startAngle * Math.PI) / 180;
    const endAngleRad = (endAngle * Math.PI) / 180;

    // Calculate arc path
    const x1 = centerX + radius * Math.cos(startAngleRad);
    const y1 = centerY + radius * Math.sin(startAngleRad);
    const x2 = centerX + radius * Math.cos(endAngleRad);
    const y2 = centerY + radius * Math.sin(endAngleRad);

    const x3 = centerX + innerRadius * Math.cos(endAngleRad);
    const y3 = centerY + innerRadius * Math.sin(endAngleRad);
    const x4 = centerX + innerRadius * Math.cos(startAngleRad);
    const y4 = centerY + innerRadius * Math.sin(startAngleRad);

    const largeArcFlag = angle > 180 ? 1 : 0;

    const pathData = [
      `M ${x1} ${y1}`,
      `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`,
      `L ${x3} ${y3}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x4} ${y4}`,
      "Z",
    ].join(" ");

    // Calculate center of arc for icon placement
    const midAngle = (startAngle + endAngle) / 2;
    const midAngleRad = (midAngle * Math.PI) / 180;
    const iconRadius = (radius + innerRadius) / 2;
    const iconX = centerX + iconRadius * Math.cos(midAngleRad);
    const iconY = centerY + iconRadius * Math.sin(midAngleRad);

    // Only show icon if segment is large enough (minimum 15% of original percentage)
    // Use original percentage, not normalized, to determine visibility
    const minPercentageForIcon = 15; // minimum percentage to show icon
    const shouldShowIcon = (section.percentage || 0) >= minPercentageForIcon;

    currentAngle = endAngle;

    return {
      ...section,
      pathData,
      iconX,
      iconY,
      midAngle,
      shouldShowIcon,
      angle,
    };
  });

  const handleMouseEnter = (
    e: React.MouseEvent<SVGPathElement>,
    section: typeof arcs[0]
  ) => {
    setHoveredSection(section.apiName);
    const svgElement = e.currentTarget.closest("svg");
    if (svgElement) {
      const rect = svgElement.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setTooltipPosition({ x, y });
    }
  };

  const handleMouseMove = (e: React.MouseEvent<SVGPathElement>) => {
    const svgElement = e.currentTarget.closest("svg");
    if (svgElement) {
      const rect = svgElement.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setTooltipPosition({ x, y });
    }
  };

  const handleMouseLeave = () => {
    setHoveredSection(null);
  };

  const hoveredArc = arcs.find((arc) => arc.apiName === hoveredSection);

  return (
    <div className="relative w-full max-w-full">
      <svg 
        width="100%" 
        height="100%" 
        viewBox={`0 0 ${size} ${size}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto"
      >
        {/* Render all arcs */}
        {arcs.map((arc) => (
          <g key={arc.apiName}>
            <path
              d={arc.pathData}
              fill={arc.color}
              stroke="none"
              className="cursor-pointer transition-all hover:opacity-90"
              onMouseEnter={(e) => handleMouseEnter(e, arc)}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              onClick={() => onSectionClick?.(arc)}
            />
            {/* Icon in center of arc - only show if segment is large enough */}
            {arc.shouldShowIcon && (
              <g transform={`translate(${arc.iconX}, ${arc.iconY})`}>
                <image
                  href={arc.icon}
                  x="-24"
                  y="-24"
                  width="48"
                  height="48"
                  className="pointer-events-none"
                />
              </g>
            )}
          </g>
        ))}
      </svg>

      {/* Tooltip */}
      {hoveredArc && hoveredSection && (
        <div
          className="absolute z-50 bg-white border border-gray-200 rounded-lg shadow-xl p-3 pointer-events-none whitespace-nowrap"
          style={{
            left: `${tooltipPosition.x + 20}px`,
            top: `${tooltipPosition.y - 10}px`,
            transform: "translateY(-100%)",
          }}
        >
          <div className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ backgroundColor: hoveredArc.color }}
            />
            <div>
              <div className="text-sm font-semibold text-gray-900">
                {hoveredArc.displayName}
              </div>
              <div className="text-xs text-gray-600">
                {hoveredArc.percentage}%
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Report Content Component
function ReportContent({ responseId }: { responseId: string | undefined }) {
  const { data: reportData, isLoading, error } = useQuestionsWithAnswers(responseId);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-500">Loading report...</p>
        </div>
      </div>
    );
  }

  if (error || !reportData) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <p className="text-red-500">Failed to load report</p>
        </div>
      </div>
    );
  }

  const { sections, overallResilienceIndex } = reportData;

  return (
    <div className="space-y-6">
      <Accordion type="multiple" className="w-full space-y-4">
        {/* Report Sections */}
        {sections.map((section, sectionIndex) => {
          const sectionConfig = SECTION_CONFIG[section.sectionName] || {
            displayName: section.sectionName,
            color: "#6B7280",
          };

          return (
            <AccordionItem
              key={sectionIndex}
              value={`section-${sectionIndex}`}
              className="bg-white rounded-lg border border-gray-200 overflow-hidden last:border-b"
            >
              <AccordionTrigger className="px-6 py-4 hover:no-underline">
                <h2 className="text-base font-medium text-gray-900">
                  {sectionConfig.displayName} (Score {section.score})
                </h2>
              </AccordionTrigger>
              <AccordionContent className="px-0 pb-0">
                {/* Questions Table */}
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">
                          Question
                        </th>
                        <th className="px-6 py-3 text-right text-sm font-semibold text-gray-900">
                          Response (1-10)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {section.questions.map((question, questionIndex) => (
                        <tr
                          key={questionIndex}
                          className={`border-b border-gray-100 ${
                            questionIndex % 2 === 0 ? "bg-white" : "bg-gray-50"
                          }`}
                        >
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {question.questionText}
                          </td>
                          <td className="px-6 py-4 text-right text-sm font-medium text-gray-900">
                            {question.response}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </div>
  );
}

export default function RQResilienceResultsPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const assessmentId = params.assessmentId as string;
  const responseId = searchParams.get("responseId") || undefined;

  const { data: scoresData, isLoading, error } = useResponseScores(responseId);

  // State for selected section - must be declared before any early returns
  const [selectedSection, setSelectedSection] = useState<any | null>(null);

  // Extract domain scores from API response (compute before early returns)
  const domainScores = scoresData?.domainScores || {};
  const overallResilienceIndex = scoresData?.overallResilienceIndex || 0;

  // Convert domainScores object to array and sort by order
  const sortedSections = Object.entries(domainScores)
    .map(([apiName, scoreData]: [string, any]) => {
      const config = SECTION_CONFIG[apiName] || {
        displayName: apiName,
        color: "#6B7280",
        order: 999,
        icon: "",
      };
      return {
        apiName,
        displayName: config.displayName,
        color: config.color,
        order: config.order,
        icon: config.icon,
        ...scoreData,
      };
    })
    .sort((a, b) => a.order - b.order);

  // Update selected section when sortedSections changes - must be before early returns
  useEffect(() => {
    if (sortedSections.length > 0 && !selectedSection) {
      setSelectedSection(sortedSections[0]);
    }
  }, [sortedSections, selectedSection]);

  // Downloading state for PDF
  const [downloading, setDownloading] = useState(false);

  // Handler to download PDF for the current responseId
  const handleDownload = async () => {
    if (!responseId) {
      // quick user feedback
      window.alert("No responseId available for download");
      return;
    }

    try {
      setDownloading(true);

      // Use the configured base URL from httpClient instead of hardcoded localhost
      const baseURL = httpClient.defaults.baseURL || process.env.NEXT_PUBLIC_API_URL;
      const downloadUrl = `${baseURL}/rq-resilience/learner/responses/${responseId}/pdf`;
      // Prefer sending Authorization header if a token is available (mirrors other APIs).
      // Fall back to credentials: 'include' when no token can be read (e.g., HttpOnly cookie flow).
      const token = typeof window !== "undefined"
        ? (localStorage.getItem("jwt") || localStorage.getItem("token") || localStorage.getItem("access_token"))
        : null;

      const fetchOptions: any = {
        method: "GET",
        headers: {},
      };

      if (token) {
        fetchOptions.headers = { Authorization: `Bearer ${token}` };
        // don't set credentials when using header-based auth
        // console.debug to help debugging in dev
        // eslint-disable-next-line no-console
        console.debug("Downloading PDF using Authorization header");
      } else {
        fetchOptions.credentials = "include";
        // eslint-disable-next-line no-console
        console.debug("Downloading PDF using cookie credentials (include)");
      }

      const res = await fetch(downloadUrl, fetchOptions);

      if (!res.ok) {
        const text = await res.text().catch(() => "");
        throw new Error(`Download failed: ${res.status} ${res.statusText} ${text}`);
      }

      const contentType = (res.headers.get("content-type") || "").toLowerCase();

      // Helper: check PDF signature (%PDF)
      const isPdfBuffer = async (buf: ArrayBuffer) => {
        try {
          const view = new Uint8Array(buf.slice(0, 4));
          return view[0] === 0x25 && view[1] === 0x50 && view[2] === 0x44 && view[3] === 0x46; // '%PDF'
        } catch (_) {
          return false;
        }
      };

      // Helper: convert base64 to Blob
      const base64ToBlob = (b64: string, mime = "application/pdf") => {
        const byteChars = atob(b64);
        const byteNumbers = new Array(byteChars.length);
        for (let i = 0; i < byteChars.length; i++) {
          byteNumbers[i] = byteChars.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        return new Blob([byteArray], { type: mime });
      };

      let blob: Blob | null = null;
      let filename = "report.pdf";

      // Try to extract filename from headers if present
      const contentDisposition = res.headers.get("content-disposition") || res.headers.get("Content-Disposition");
      if (contentDisposition) {
        const match = /filename\*=UTF-8''([^;\n\r]*)/.exec(contentDisposition) || /filename="?([^";]*)"?/.exec(contentDisposition);
        if (match && match[1]) {
          try {
            filename = decodeURIComponent(match[1]);
          } catch (e) {
            filename = match[1];
          }
        }
      }

      if (contentType.includes("application/pdf")) {
        // Normal case: PDF bytes
        blob = await res.blob();
      } else if (contentType.includes("application/json") || contentType.includes("text/plain") || contentType === "") {
        // Possibly wrapped JSON (ResponseInterceptor) or base64 payload
        const text = await res.text();
        // Try parse JSON
        try {
          const json = JSON.parse(text);
          // If backend wrapped binary as base64 in data
          // Common shapes: { code, status, message, data: '<base64>' } or { data: { file: '<base64>' } }
          const maybeBase64 = (json && (json.data || json.file || json.payload)) || null;
          if (typeof maybeBase64 === "string") {
            // crude base64 check
            const isBase64 = /^[A-Za-z0-9+/=\n\r]+$/.test(maybeBase64.replace(/\s+/g, ""));
            if (isBase64) {
              blob = base64ToBlob(maybeBase64.replace(/\s+/g, ""));
            } else {
              // not base64 -> likely an error message
              // eslint-disable-next-line no-console
              console.error("JSON response from download endpoint (not base64):", json);
              window.alert("Download failed: server returned JSON instead of PDF. Check console for details.");
              return;
            }
          } else {
            // Not base64: probably an error wrapper
            // eslint-disable-next-line no-console
            console.error("JSON response from download endpoint:", json);
            window.alert("Download failed: server returned JSON instead of PDF. Check console for details.");
            return;
          }
        } catch (e) {
          // Not JSON, try as blob anyway
          const possibleBlob = new Blob([text], { type: "application/octet-stream" });
          const buf = await possibleBlob.arrayBuffer();
          const ok = await isPdfBuffer(buf);
          if (ok) {
            blob = possibleBlob;
          } else {
            // Dump diagnostics: headers and first bytes
            const firstBytes = Array.from(new Uint8Array(buf.slice(0, 64))).map((b) => b.toString(16).padStart(2, "0")).join(" ");
            // eslint-disable-next-line no-console
            console.error("Download returned non-PDF payload. contentType:", contentType);
            // eslint-disable-next-line no-console
            console.error("Response headers:");
            // print headers
            res.headers.forEach((v, k) => console.error(k, v));
            // eslint-disable-next-line no-console
            console.error("First 64 bytes:", firstBytes);
            window.alert("Download failed: server returned an unexpected payload. Check console for diagnostics.");
            return;
          }
        }
      } else {
        // Unknown content-type: try blob and validate
        const possible = await res.blob();
        const buf = await possible.arrayBuffer();
        if (await isPdfBuffer(buf)) {
          blob = possible;
        } else {
          const firstBytes = Array.from(new Uint8Array(buf.slice(0, 64))).map((b) => b.toString(16).padStart(2, "0")).join(" ");
          // eslint-disable-next-line no-console
          console.error("Download returned non-PDF payload. contentType:", contentType);
          res.headers.forEach((v, k) => console.error(k, v));
          // eslint-disable-next-line no-console
          console.error("First 64 bytes:", firstBytes);
          window.alert("Download failed: server returned an unexpected payload. Check console for diagnostics.");
          return;
        }
      }

      // Finalize and trigger download
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      } else {
        window.alert("Download failed: no valid PDF data received.");
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Failed to download PDF:", error);
      window.alert("Failed to download PDF. See console for details.");
    } finally {
      setDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <>
        <Header>
          <HeaderTitle>RQ Resilience</HeaderTitle>
        </Header>
        <div className="px-8 pt-5 pb-3 min-h-[calc(100vh-3.4rem)] flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-500">Loading results...</p>
          </div>
        </div>
      </>
    );
  }

  if (error || !scoresData) {
    return (
      <>
        <Header>
          <HeaderTitle>RQ Resilience</HeaderTitle>
        </Header>
        <div className="px-8 pt-5 pb-3 min-h-[calc(100vh-3.4rem)] flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-500">Failed to load results</p>
          </div>
        </div>
      </>
    );
  }

  // Extract the second part after "&" for the heading
  const getSectionHeading = (displayName: string) => {
    const parts = displayName.split("&");
    if (parts.length > 1) {
      return parts[1].trim() + " Point";
    }
    return displayName;
  };

  return (
    <>
      <Header>
        <HeaderTitle>RQ Resilience</HeaderTitle>
      </Header>

      <div className="px-8 pt-5 pb-3 min-h-[calc(100vh-3.4rem)]">
        {/* Page Title + Download */}
        <div className="mb-4 flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-gray-900">Evaluation Result</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex items-center gap-2 rounded-md bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-3 py-2 text-sm font-medium"
              aria-label="Download PDF"
            >
              {downloading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Downloading...</span>
                </>
              ) : (
                <span>Download PDF</span>
              )}
            </button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="Summary" className="w-full">
          <TabsList className="mb-4 h-12 w-fit bg-gray-100 p-1">
            <TabsTrigger 
              value="Summary" 
              className="h-10 px-4 text-base font-medium data-[state=active]:bg-white data-[state=active]:shadow-none"
            >
              Summary
            </TabsTrigger>
            <TabsTrigger 
              value="Report" 
              className="h-10 px-4 text-base font-medium data-[state=active]:bg-white data-[state=active]:shadow-none"
            >
              Report
            </TabsTrigger>
          </TabsList>

          <TabsContent value="Summary" className="mt-0">
            {/* Main Content - 3 Column Grid Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Side - Selected Section Display */}
          <div className="lg:col-span-4 w-full">
            {selectedSection ? (
              <div className="bg-white p-4 space-y-6">
                {/* Growth Point Heading */}
                <h2 className="text-3xl font-bold text-gray-900">
                  {getSectionHeading(selectedSection.displayName)}
                </h2>

                {/* Main Description */}
                {selectedSection.your_result && (
                  <p className="text-lg text-gray-700 leading-relaxed">
                    {selectedSection.your_result}
                  </p>
                )}

                {/* Section Header with Icon and Percentage */}
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 flex items-center justify-center">
                    <Image
                      src={selectedSection.icon}
                      alt={selectedSection.displayName}
                      width={32}
                      height={32}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">
                    {selectedSection.displayName}
                  </h3>
                  <span className="ml-auto text-2xl font-bold text-gray-900">
                    {selectedSection.percentage || 0}%
                  </span>
                </div>

                {/* Section Details */}
                <div className="space-y-3 text-base text-gray-900">
                  <div>
                    <span className="font-bold">Raw Score:</span>{" "}
                    <span className="font-normal">{selectedSection.rawScore || 0}</span>
                  </div>
                  {selectedSection.classification && (
                    <div>
                      <span className="font-bold">Classification:</span>{" "}
                      <span className="font-normal">{selectedSection.classification}</span>
                    </div>
                  )}
                  {selectedSection.definition && (
                    <div>
                      <span className="font-bold">Definition:</span>{" "}
                      <span className="font-normal">{selectedSection.definition}</span>
                    </div>
                  )}
                  {selectedSection.how_others_may_see_you && (
                    <div>
                      <span className="font-bold">How Others May See You:</span>{" "}
                      <span className="font-normal">{selectedSection.how_others_may_see_you}</span>
                    </div>
                  )}
                  {selectedSection.quick_tip && (
                    <div>
                      <span className="font-bold">Quick Tip:</span>{" "}
                      <span className="font-normal">{selectedSection.quick_tip}</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white p-4 text-center">
                <p className="text-gray-500">No section selected</p>
              </div>
            )}
          </div>

          {/* Middle - Graph */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            {/* Custom Donut Chart */}
            <div className="w-full flex justify-center">
              <DonutChart 
                sections={sortedSections} 
                onSectionClick={(section) => setSelectedSection(section)}
              />
            </div>
          </div>

          {/* Right Side - Legend */}
          <div className="lg:col-span-3 flex flex-col justify-center">
            <div className="space-y-1">
              {sortedSections.map((section: any) => {
                return (
                  <div
                    key={section.apiName}
                    className="flex items-center gap-2 py-1"
                  >
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: section.color }}
                    />
                    <div className="text-sm font-medium text-gray-900">
                      {section.displayName}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
            </div>
          </TabsContent>

          <TabsContent value="Report" className="mt-0">
            <ReportContent responseId={responseId} />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}

