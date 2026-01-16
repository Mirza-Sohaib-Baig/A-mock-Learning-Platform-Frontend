# RQ Resilience Results Page - Complete Documentation

## Overview
This documentation explains the complete implementation of the `/rq-resilience/[assessmentId]/results?responseId=XXX` page. It covers all API calls, UI components, interactions, click handlers, design structure, and data flow. This guide can be used to implement the same functionality in any other website.

---

## Table of Contents
1. [Page Route & URL Structure](#page-route--url-structure)
2. [API Calls & When They're Triggered](#api-calls--when-theyre-triggered)
3. [Component Structure](#component-structure)
4. [Data Flow](#data-flow)
5. [UI Design & Layout](#ui-design--layout)
6. [Click Handlers & Interactions](#click-handlers--interactions)
7. [Donut Chart Implementation](#donut-chart-implementation)
8. [PDF Download Functionality](#pdf-download-functionality)
9. [Complete Code Implementation](#complete-code-implementation)
10. [Adapting for Different APIs](#adapting-for-different-apis)

---

## Page Route & URL Structure

### Route Pattern
```
/rq-resilience/[assessmentId]/results?responseId=XXX
```

### URL Parameters
- **Path Parameter**: `assessmentId` (string) - The assessment identifier
- **Query Parameter**: `responseId` (string) - The response identifier from the assessment

### Example URL
```
/rq-resilience/abc123/results?responseId=xyz789
```

### Route Extraction
```typescript
const params = useParams();
const searchParams = useSearchParams();
const assessmentId = params.assessmentId as string;
const responseId = searchParams.get("responseId") || undefined;
```

---

## API Calls & When They're Triggered

### 1. Get Response Scores API

#### Endpoint
```
GET /rq-resilience/learner/responses/{responseId}/scores
```

#### When It's Called
- **Trigger**: Automatically when component mounts
- **Condition**: Only if `responseId` is available in URL query params
- **Hook**: `useResponseScores(responseId)`

#### Implementation
```typescript
// API Service
getResponseScores: async (responseId: string): Promise<any> => {
  const response = await httpClient.get(
    `${BASE_URL}/learner/responses/${responseId}/scores`
  );
  return response.data.data || response.data;
}

// React Query Hook
export function useResponseScores(responseId: string | undefined) {
  return useQuery({
    queryKey: ["responses", responseId, "scores"],
    queryFn: () => rqResilienceApi.learner.getResponseScores(responseId!),
    enabled: !!responseId, // Only fetch if responseId exists
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });
}

// Component Usage
const { data: scoresData, isLoading, error } = useResponseScores(responseId);
```

#### Response Structure
```typescript
{
  domainScores: {
    "Voice & Contribution": {
      percentage: number,
      rawScore: number,
      classification: string,
      definition: string,
      your_result: string,
      how_others_may_see_you: string,
      quick_tip: string,
    },
    "Clarity & Expectations": { ... },
    // ... other sections
  },
  overallResilienceIndex: number
}
```

#### When It's Used
- **On Page Load**: Automatically fetches when component mounts
- **Data Used For**: 
  - Donut chart rendering
  - Section details display
  - Overall resilience index
  - Section selection

---

### 2. Get Questions With Answers API (Report Tab)

#### Endpoint
```
GET /rq-resilience/learner/responses/{responseId}/questions-with-answers
```

#### When It's Called
- **Trigger**: When user clicks on "Report" tab
- **Condition**: Only if `responseId` is available
- **Hook**: `useQuestionsWithAnswers(responseId)` (lazy loaded in ReportContent component)

#### Implementation
```typescript
// API Service
getQuestionsWithAnswers: async (responseId: string): Promise<{
  overallResilienceIndex: number;
  sections: Array<{
    sectionName: string;
    score: number;
    questions: Array<{
      questionText: string;
      response: number;
    }>;
  }>;
}> => {
  const response = await httpClient.get(
    `${BASE_URL}/learner/responses/${responseId}/questions-with-answers`
  );
  return response.data.data || response.data;
}

// React Query Hook
export function useQuestionsWithAnswers(responseId: string | undefined) {
  return useQuery({
    queryKey: ["responses", responseId, "questions-with-answers"],
    queryFn: () => rqResilienceApi.learner.getQuestionsWithAnswers(responseId!),
    enabled: !!responseId,
    staleTime: 5 * 60 * 1000,
  });
}

// Component Usage (in ReportContent)
function ReportContent({ responseId }: { responseId: string | undefined }) {
  const { data: reportData, isLoading, error } = useQuestionsWithAnswers(responseId);
  // ... render report
}
```

#### Response Structure
```typescript
{
  overallResilienceIndex: number,
  sections: [
    {
      sectionName: "Voice & Contribution",
      score: 75,
      questions: [
        {
          questionText: "I feel comfortable speaking up...",
          response: 8
        },
        // ... more questions
      ]
    },
    // ... more sections
  ]
}
```

#### When It's Used
- **On Tab Click**: Fetches when "Report" tab is clicked
- **Data Used For**: 
  - Accordion sections with questions
  - Question-response table
  - Section scores display

---

### 3. Download PDF API

#### Endpoint
```
GET /rq-resilience/learner/responses/{responseId}/pdf
```

#### When It's Called
- **Trigger**: When user clicks "Download PDF" button
- **Condition**: Only if `responseId` is available
- **Method**: Direct `fetch()` call (not through React Query)

#### Implementation
```typescript
const handleDownload = async () => {
  if (!responseId) {
    window.alert("No responseId available for download");
    return;
  }

  try {
    setDownloading(true);

    // Construct download URL
    const baseURL = httpClient.defaults.baseURL || process.env.NEXT_PUBLIC_API_URL;
    const downloadUrl = `${baseURL}/rq-resilience/learner/responses/${responseId}/pdf`;

    // Get authentication token
    const token = typeof window !== "undefined"
      ? (localStorage.getItem("jwt") || localStorage.getItem("token") || localStorage.getItem("access_token"))
      : null;

    // Prepare fetch options
    const fetchOptions: any = {
      method: "GET",
      headers: {},
    };

    // Add authentication
    if (token) {
      fetchOptions.headers = { Authorization: `Bearer ${token}` };
    } else {
      fetchOptions.credentials = "include"; // Cookie-based auth
    }

    // Fetch PDF
    const res = await fetch(downloadUrl, fetchOptions);

    if (!res.ok) {
      throw new Error(`Download failed: ${res.status} ${res.statusText}`);
    }

    // Handle different response types
    const contentType = (res.headers.get("content-type") || "").toLowerCase();
    let blob: Blob | null = null;
    let filename = "report.pdf";

    // Extract filename from headers
    const contentDisposition = res.headers.get("content-disposition");
    if (contentDisposition) {
      const match = /filename\*=UTF-8''([^;\n\r]*)/.exec(contentDisposition) || 
                    /filename="?([^";]*)"?/.exec(contentDisposition);
      if (match && match[1]) {
        filename = decodeURIComponent(match[1]);
      }
    }

    // Handle PDF response
    if (contentType.includes("application/pdf")) {
      blob = await res.blob();
    } else if (contentType.includes("application/json")) {
      // Handle base64 encoded PDF in JSON
      const text = await res.text();
      const json = JSON.parse(text);
      const maybeBase64 = json.data || json.file || json.payload;
      if (typeof maybeBase64 === "string") {
        blob = base64ToBlob(maybeBase64);
      }
    }

    // Trigger download
    if (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }
  } catch (error) {
    console.error("Failed to download PDF:", error);
    window.alert("Failed to download PDF. See console for details.");
  } finally {
    setDownloading(false);
  }
};
```

#### When It's Used
- **On Button Click**: User clicks "Download PDF" button
- **Returns**: PDF file download

---

## Component Structure

### Main Component Hierarchy
```
RQResilienceResultsPage (Main Component)
├── Header
│   └── HeaderTitle: "RQ Resilience"
├── Page Title + Download Button
├── Tabs Component
│   ├── TabsList
│   │   ├── TabsTrigger: "Summary"
│   │   └── TabsTrigger: "Report"
│   ├── TabsContent: "Summary"
│   │   └── 3-Column Grid Layout
│   │       ├── Left Column (4 cols): Selected Section Details
│   │       ├── Middle Column (5 cols): Donut Chart
│   │       └── Right Column (3 cols): Legend
│   └── TabsContent: "Report"
│       └── ReportContent Component
│           └── Accordion with Sections
│               └── Questions Table
└── DonutChart Component (Reusable)
    ├── SVG Paths (Arc Segments)
    ├── Icons (in center of arcs)
    └── Tooltip (on hover)
```

---

## Data Flow

### Complete Data Flow Diagram

```
1. Page Load
   ↓
2. Extract responseId from URL query params
   ↓
3. useResponseScores(responseId) hook triggers
   ↓
4. API Call: GET /learner/responses/{responseId}/scores
   ↓
5. Response Data Received
   ↓
6. Transform domainScores object to array
   ↓
7. Map to sortedSections with config (colors, icons, display names)
   ↓
8. Set selectedSection to first section (useEffect)
   ↓
9. Render UI:
   - Donut Chart (sortedSections)
   - Selected Section Details (selectedSection)
   - Legend (sortedSections)
   ↓
10. User Interactions:
    - Click on donut segment → setSelectedSection
    - Click "Report" tab → useQuestionsWithAnswers() triggers
    - Click "Download PDF" → handleDownload() executes
```

### State Management

```typescript
// Component State
const [selectedSection, setSelectedSection] = useState<any | null>(null);
const [downloading, setDownloading] = useState(false);

// URL Parameters
const assessmentId = params.assessmentId as string;
const responseId = searchParams.get("responseId") || undefined;

// API Data
const { data: scoresData, isLoading, error } = useResponseScores(responseId);

// Derived Data
const domainScores = scoresData?.domainScores || {};
const overallResilienceIndex = scoresData?.overallResilienceIndex || 0;

// Transformed Data
const sortedSections = Object.entries(domainScores)
  .map(([apiName, scoreData]) => {
    const config = SECTION_CONFIG[apiName];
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
```

---

## UI Design & Layout

### Page Layout Structure

```
┌─────────────────────────────────────────────────────────┐
│ Header: "RQ Resilience"                                 │
├─────────────────────────────────────────────────────────┤
│ Title: "Evaluation Result"    [Download PDF Button]     │
├─────────────────────────────────────────────────────────┤
│ [Summary Tab] [Report Tab]                              │
├─────────────────────────────────────────────────────────┤
│ ┌──────────┬──────────────┬──────────┐                 │
│ │          │              │          │                 │
│ │ Selected │   Donut      │ Legend   │                 │
│ │ Section  │   Chart      │          │                 │
│ │ Details  │   (700x700)  │          │                 │
│ │ (4 cols) │   (5 cols)   │ (3 cols) │                 │
│ │          │              │          │                 │
│ └──────────┴──────────────┴──────────┘                 │
└─────────────────────────────────────────────────────────┘
```

### Grid Layout (Summary Tab)

```typescript
<div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
  {/* Left Column - Selected Section (4 columns) */}
  <div className="lg:col-span-4 w-full">
    {/* Section details card */}
  </div>

  {/* Middle Column - Donut Chart (5 columns) */}
  <div className="lg:col-span-5 flex flex-col items-center justify-center">
    <DonutChart sections={sortedSections} onSectionClick={...} />
  </div>

  {/* Right Column - Legend (3 columns) */}
  <div className="lg:col-span-3 flex flex-col justify-center">
    {/* Legend items */}
  </div>
</div>
```

### Section Details Card (Left Column)

```typescript
<div className="bg-white p-4 space-y-6">
  {/* Growth Point Heading */}
  <h2 className="text-3xl font-bold text-gray-900">
    {getSectionHeading(selectedSection.displayName)}
  </h2>

  {/* Main Description */}
  <p className="text-lg text-gray-700 leading-relaxed">
    {selectedSection.your_result}
  </p>

  {/* Section Header with Icon and Percentage */}
  <div className="flex items-center gap-3">
    <Image src={selectedSection.icon} width={32} height={32} />
    <h3 className="text-xl font-bold">{selectedSection.displayName}</h3>
    <span className="ml-auto text-2xl font-bold">{selectedSection.percentage}%</span>
  </div>

  {/* Section Details */}
  <div className="space-y-3 text-base text-gray-900">
    <div><span className="font-bold">Raw Score:</span> {selectedSection.rawScore}</div>
    <div><span className="font-bold">Classification:</span> {selectedSection.classification}</div>
    <div><span className="font-bold">Definition:</span> {selectedSection.definition}</div>
    <div><span className="font-bold">How Others May See You:</span> {selectedSection.how_others_may_see_you}</div>
    <div><span className="font-bold">Quick Tip:</span> {selectedSection.quick_tip}</div>
  </div>
</div>
```

### Legend (Right Column)

```typescript
<div className="space-y-1">
  {sortedSections.map((section) => (
    <div key={section.apiName} className="flex items-center gap-2 py-1">
      <div 
        className="w-3 h-3 rounded-full flex-shrink-0"
        style={{ backgroundColor: section.color }}
      />
      <div className="text-sm font-medium text-gray-900">
        {section.displayName}
      </div>
    </div>
  ))}
</div>
```

### Report Tab Layout

```typescript
<Accordion type="multiple" className="w-full space-y-4">
  {sections.map((section, sectionIndex) => (
    <AccordionItem key={sectionIndex} value={`section-${sectionIndex}`}>
      <AccordionTrigger>
        <h2>{sectionConfig.displayName} (Score {section.score})</h2>
      </AccordionTrigger>
      <AccordionContent>
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50">
              <th>Question</th>
              <th>Response (1-10)</th>
            </tr>
          </thead>
          <tbody>
            {section.questions.map((question, questionIndex) => (
              <tr key={questionIndex}>
                <td>{question.questionText}</td>
                <td className="text-right">{question.response}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </AccordionContent>
    </AccordionItem>
  ))}
</Accordion>
```

---

## Click Handlers & Interactions

### 1. Donut Chart Section Click

```typescript
// Handler
const handleSectionClick = (section: typeof sortedSections[0]) => {
  setSelectedSection(section);
};

// Implementation in DonutChart
<path
  onClick={() => onSectionClick?.(arc)}
  className="cursor-pointer transition-all hover:opacity-90"
/>

// Usage
<DonutChart 
  sections={sortedSections} 
  onSectionClick={(section) => setSelectedSection(section)}
/>
```

**What Happens:**
1. User clicks on a donut chart segment
2. `onSectionClick` callback is triggered
3. `setSelectedSection(section)` updates state
4. Left column re-renders with new section details

### 2. Tab Click (Summary/Report)

```typescript
<Tabs defaultValue="Summary" className="w-full">
  <TabsList>
    <TabsTrigger value="Summary">Summary</TabsTrigger>
    <TabsTrigger value="Report">Report</TabsTrigger>
  </TabsList>
  
  <TabsContent value="Summary">
    {/* Summary content */}
  </TabsContent>
  
  <TabsContent value="Report">
    <ReportContent responseId={responseId} />
  </TabsContent>
</Tabs>
```

**What Happens:**
1. User clicks "Report" tab
2. `TabsContent value="Report"` becomes active
3. `ReportContent` component mounts
4. `useQuestionsWithAnswers(responseId)` hook triggers
5. API call: `GET /learner/responses/{responseId}/questions-with-answers`
6. Report data loads and displays in accordion

### 3. Download PDF Button Click

```typescript
<button
  onClick={handleDownload}
  disabled={downloading}
  className="..."
>
  {downloading ? "Downloading..." : "Download PDF"}
</button>
```

**What Happens:**
1. User clicks "Download PDF" button
2. `handleDownload()` function executes
3. `setDownloading(true)` - shows loading state
4. Fetch request to PDF endpoint
5. PDF blob is created
6. Download is triggered via `<a>` element
7. `setDownloading(false)` - hides loading state

### 4. Donut Chart Hover (Tooltip)

```typescript
const handleMouseEnter = (e: React.MouseEvent<SVGPathElement>, section: typeof arcs[0]) => {
  setHoveredSection(section.apiName);
  const svgElement = e.currentTarget.closest("svg");
  if (svgElement) {
    const rect = svgElement.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setTooltipPosition({ x, y });
  }
};

// In render
{hoveredArc && hoveredSection && (
  <div
    className="absolute z-50 bg-white border border-gray-200 rounded-lg shadow-xl p-3"
    style={{
      left: `${tooltipPosition.x + 20}px`,
      top: `${tooltipPosition.y - 10}px`,
    }}
  >
    <div>{hoveredArc.displayName}</div>
    <div>{hoveredArc.percentage}%</div>
  </div>
)}
```

**What Happens:**
1. User hovers over donut chart segment
2. `handleMouseEnter` sets hovered section and tooltip position
3. Tooltip appears showing section name and percentage
4. On mouse leave, tooltip disappears

### 5. Accordion Expand/Collapse (Report Tab)

```typescript
<Accordion type="multiple" className="w-full space-y-4">
  {sections.map((section, sectionIndex) => (
    <AccordionItem value={`section-${sectionIndex}`}>
      <AccordionTrigger>
        {sectionConfig.displayName} (Score {section.score})
      </AccordionTrigger>
      <AccordionContent>
        {/* Questions table */}
      </AccordionContent>
    </AccordionItem>
  ))}
</Accordion>
```

**What Happens:**
1. User clicks accordion trigger
2. Accordion expands/collapses
3. Questions table shows/hides
4. Multiple sections can be open simultaneously (`type="multiple"`)

---

## Donut Chart Implementation

### Chart Configuration

```typescript
const size = 700; // SVG viewBox size
const centerX = size / 2; // 350
const centerY = size / 2; // 350
const radius = 280; // Outer radius
const innerRadius = 140; // Inner radius (thickness = radius - innerRadius)
```

### Section Configuration

```typescript
const SECTION_CONFIG: Record<string, {
  displayName: string;
  color: string;
  order: number;
  icon: string;
}> = {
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
  // ... more sections
};
```

### Arc Calculation

```typescript
// Normalize percentages to ensure they add up to 100%
const totalPercentage = sections.reduce(
  (sum, section) => sum + (section.percentage || 0),
  0
);

const normalizedSections = sections.map((section) => ({
  ...section,
  normalizedPercentage: totalPercentage > 0
    ? (section.percentage || 0) / totalPercentage
    : 1 / sections.length,
}));

// Calculate arcs
let currentAngle = -90; // Start at top (12 o'clock)

const arcs = normalizedSections.map((section) => {
  const angle = section.normalizedPercentage * 360;
  const startAngle = currentAngle;
  const endAngle = currentAngle + angle;

  // Convert to radians
  const startAngleRad = (startAngle * Math.PI) / 180;
  const endAngleRad = (endAngle * Math.PI) / 180;

  // Calculate arc path coordinates
  const x1 = centerX + radius * Math.cos(startAngleRad);
  const y1 = centerY + radius * Math.sin(startAngleRad);
  const x2 = centerX + radius * Math.cos(endAngleRad);
  const y2 = centerY + radius * Math.sin(endAngleRad);
  const x3 = centerX + innerRadius * Math.cos(endAngleRad);
  const y3 = centerY + innerRadius * Math.sin(endAngleRad);
  const x4 = centerX + innerRadius * Math.cos(startAngleRad);
  const y4 = centerY + innerRadius * Math.sin(startAngleRad);

  const largeArcFlag = angle > 180 ? 1 : 0;

  // SVG path data
  const pathData = [
    `M ${x1} ${y1}`, // Move to start point
    `A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}`, // Outer arc
    `L ${x3} ${y3}`, // Line to inner end
    `A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x4} ${y4}`, // Inner arc
    "Z", // Close path
  ].join(" ");

  // Calculate icon position (center of arc)
  const midAngle = (startAngle + endAngle) / 2;
  const midAngleRad = (midAngle * Math.PI) / 180;
  const iconRadius = (radius + innerRadius) / 2;
  const iconX = centerX + iconRadius * Math.cos(midAngleRad);
  const iconY = centerY + iconRadius * Math.sin(midAngleRad);

  // Only show icon if segment is large enough (>= 15%)
  const shouldShowIcon = (section.percentage || 0) >= 15;

  currentAngle = endAngle;

  return {
    ...section,
    pathData,
    iconX,
    iconY,
    shouldShowIcon,
    angle,
  };
});
```

### SVG Rendering

```typescript
<svg 
  width="100%" 
  height="100%" 
  viewBox={`0 0 ${size} ${size}`}
  preserveAspectRatio="xMidYMid meet"
>
  {arcs.map((arc) => (
    <g key={arc.apiName}>
      {/* Arc path */}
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
      
      {/* Icon in center of arc */}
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
```

---

## PDF Download Functionality

### Complete Download Handler

```typescript
const handleDownload = async () => {
  if (!responseId) {
    window.alert("No responseId available for download");
    return;
  }

  try {
    setDownloading(true);

    // 1. Construct URL
    const baseURL = httpClient.defaults.baseURL || process.env.NEXT_PUBLIC_API_URL;
    const downloadUrl = `${baseURL}/rq-resilience/learner/responses/${responseId}/pdf`;

    // 2. Get authentication
    const token = typeof window !== "undefined"
      ? (localStorage.getItem("jwt") || localStorage.getItem("token") || localStorage.getItem("access_token"))
      : null;

    // 3. Prepare fetch options
    const fetchOptions: any = {
      method: "GET",
      headers: {},
    };

    if (token) {
      fetchOptions.headers = { Authorization: `Bearer ${token}` };
    } else {
      fetchOptions.credentials = "include";
    }

    // 4. Fetch PDF
    const res = await fetch(downloadUrl, fetchOptions);

    if (!res.ok) {
      throw new Error(`Download failed: ${res.status} ${res.statusText}`);
    }

    // 5. Handle response
    const contentType = (res.headers.get("content-type") || "").toLowerCase();
    let blob: Blob | null = null;
    let filename = "report.pdf";

    // Extract filename
    const contentDisposition = res.headers.get("content-disposition");
    if (contentDisposition) {
      const match = /filename\*=UTF-8''([^;\n\r]*)/.exec(contentDisposition) || 
                    /filename="?([^";]*)"?/.exec(contentDisposition);
      if (match && match[1]) {
        filename = decodeURIComponent(match[1]);
      }
    }

    // Handle different content types
    if (contentType.includes("application/pdf")) {
      blob = await res.blob();
    } else if (contentType.includes("application/json")) {
      const text = await res.text();
      const json = JSON.parse(text);
      const maybeBase64 = json.data || json.file || json.payload;
      if (typeof maybeBase64 === "string") {
        blob = base64ToBlob(maybeBase64);
      }
    }

    // 6. Trigger download
    if (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    }
  } catch (error) {
    console.error("Failed to download PDF:", error);
    window.alert("Failed to download PDF. See console for details.");
  } finally {
    setDownloading(false);
  }
};
```

### Helper Functions

```typescript
// Convert base64 to Blob
const base64ToBlob = (b64: string, mime = "application/pdf") => {
  const byteChars = atob(b64);
  const byteNumbers = new Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  return new Blob([byteArray], { type: mime });
};

// Check if buffer is PDF
const isPdfBuffer = async (buf: ArrayBuffer) => {
  try {
    const view = new Uint8Array(buf.slice(0, 4));
    return view[0] === 0x25 && view[1] === 0x50 && view[2] === 0x44 && view[3] === 0x46; // '%PDF'
  } catch (_) {
    return false;
  }
};
```

---

## Complete Code Implementation

### Main Component

```typescript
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

// Section configuration
const SECTION_CONFIG: Record<string, {
  displayName: string;
  color: string;
  order: number;
  icon: string;
}> = {
  "Voice & Contribution": {
    displayName: "Voice & Contribution",
    color: "#6CE5E8",
    order: 1,
    icon: "/Voice-&-Contribution.svg",
  },
  // ... more sections
};

export default function RQResilienceResultsPage() {
  // URL parameters
  const params = useParams();
  const searchParams = useSearchParams();
  const assessmentId = params.assessmentId as string;
  const responseId = searchParams.get("responseId") || undefined;

  // State
  const [selectedSection, setSelectedSection] = useState<any | null>(null);
  const [downloading, setDownloading] = useState(false);

  // API calls
  const { data: scoresData, isLoading, error } = useResponseScores(responseId);

  // Extract and transform data
  const domainScores = scoresData?.domainScores || {};
  const overallResilienceIndex = scoresData?.overallResilienceIndex || 0;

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

  // Set default selected section
  useEffect(() => {
    if (sortedSections.length > 0 && !selectedSection) {
      setSelectedSection(sortedSections[0]);
    }
  }, [sortedSections, selectedSection]);

  // Download handler
  const handleDownload = async () => {
    // ... download logic (see PDF Download section)
  };

  // Loading state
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

  // Error state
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

  // Helper function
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
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="inline-flex items-center gap-2 rounded-md bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-3 py-2 text-sm font-medium"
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

        {/* Tabs */}
        <Tabs defaultValue="Summary" className="w-full">
          <TabsList className="mb-4 h-12 w-fit bg-gray-100 p-1">
            <TabsTrigger value="Summary">Summary</TabsTrigger>
            <TabsTrigger value="Report">Report</TabsTrigger>
          </TabsList>

          <TabsContent value="Summary" className="mt-0">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              {/* Left Column */}
              <div className="lg:col-span-4 w-full">
                {selectedSection && (
                  <div className="bg-white p-4 space-y-6">
                    <h2 className="text-3xl font-bold text-gray-900">
                      {getSectionHeading(selectedSection.displayName)}
                    </h2>
                    {selectedSection.your_result && (
                      <p className="text-lg text-gray-700 leading-relaxed">
                        {selectedSection.your_result}
                      </p>
                    )}
                    {/* ... more section details */}
                  </div>
                )}
              </div>

              {/* Middle Column */}
              <div className="lg:col-span-5 flex flex-col items-center justify-center">
                <DonutChart 
                  sections={sortedSections} 
                  onSectionClick={(section) => setSelectedSection(section)}
                />
              </div>

              {/* Right Column */}
              <div className="lg:col-span-3 flex flex-col justify-center">
                <div className="space-y-1">
                  {sortedSections.map((section: any) => (
                    <div key={section.apiName} className="flex items-center gap-2 py-1">
                      <div
                        className="w-3 h-3 rounded-full flex-shrink-0"
                        style={{ backgroundColor: section.color }}
                      />
                      <div className="text-sm font-medium text-gray-900">
                        {section.displayName}
                      </div>
                    </div>
                  ))}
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
```

---

## Adapting for Different APIs

### Scenario 1: Different Endpoint Structure

```typescript
// Current: GET /rq-resilience/learner/responses/{responseId}/scores
// New: GET /api/assessments/{assessmentId}/results/{responseId}

getResponseScores: async (assessmentId: string, responseId: string) => {
  const response = await httpClient.get(
    `/api/assessments/${assessmentId}/results/${responseId}`
  );
  return response.data;
}
```

### Scenario 2: Different Response Format

```typescript
// Current format
{
  domainScores: { "Section Name": { percentage: 75, ... } },
  overallResilienceIndex: 80
}

// New format
{
  sections: [
    { name: "Section Name", score: 75, percentage: 75, ... }
  ],
  overallScore: 80
}

// Transformation
const transformScores = (data: any) => {
  const domainScores: Record<string, any> = {};
  data.sections.forEach((section: any) => {
    domainScores[section.name] = {
      percentage: section.percentage,
      rawScore: section.score,
      // ... map other fields
    };
  });
  return {
    domainScores,
    overallResilienceIndex: data.overallScore,
  };
};
```

### Scenario 3: Different PDF Endpoint

```typescript
// Current: GET /rq-resilience/learner/responses/{responseId}/pdf
// New: POST /api/reports/generate with body { responseId }

const handleDownload = async () => {
  const res = await fetch("/api/reports/generate", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
    body: JSON.stringify({ responseId }),
  });
  // ... rest of download logic
};
```

---

## Summary

### Key Points

1. **API Calls**:
   - `GET /learner/responses/{responseId}/scores` - On page load
   - `GET /learner/responses/{responseId}/questions-with-answers` - On Report tab click
   - `GET /learner/responses/{responseId}/pdf` - On Download button click

2. **UI Structure**:
   - 3-column grid layout (Summary tab)
   - Donut chart with interactive segments
   - Accordion-based report (Report tab)

3. **Interactions**:
   - Click donut segment → Update selected section
   - Click tab → Load report data
   - Click download → Fetch and download PDF

4. **Data Flow**:
   - URL params → Extract responseId → Fetch scores → Transform → Render

### Quick Reference

```typescript
// 1. Extract URL params
const responseId = searchParams.get("responseId");

// 2. Fetch scores
const { data: scoresData } = useResponseScores(responseId);

// 3. Transform data
const sortedSections = Object.entries(scoresData.domainScores)
  .map(([name, data]) => ({ ...config, ...data }))
  .sort((a, b) => a.order - b.order);

// 4. Render UI
<DonutChart sections={sortedSections} onSectionClick={setSelectedSection} />
```

---

## Conclusion

This documentation provides a complete guide to implementing the RQ Resilience Results page. The implementation includes:

- **3 API endpoints** with different triggers
- **Interactive donut chart** with click handlers
- **Tab-based navigation** (Summary/Report)
- **PDF download** functionality
- **Responsive grid layout**
- **Complete data transformation** logic

All code examples and patterns can be adapted for different API structures and endpoints while maintaining the same UI/UX experience.

