"use client";

import { Header } from "@/components/header";
import { useRouter } from "next/navigation";
import { useCaseById, useUpdateCase, useAddNote, useCaseHistory } from "@/hooks/use-cases";
import { useState, useEffect } from "react";
import { CircleChevronLeft } from "lucide-react";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { useFlagTypes } from "@/hooks/use-case-data";
import { CaseManagementRouteGuard } from "@/components/guards/whoami-route-guard";
import { usePermission } from "@/hooks/use-permission";

interface CaseDetailsPageProps {
  params: Promise<{ id: string }>;
}

function CaseDetailsPageContent({ params }: CaseDetailsPageProps) {
  const router = useRouter();
  const [caseId, setCaseId] = useState<string>("");
  const [newNote, setNewNote] = useState("");
  const [status, setStatus] = useState<string>("");
  const [originalStatus, setOriginalStatus] = useState<string>("");
  const [shareWithInstructor, setShareWithInstructor] = useState(true);
  const updateCaseMutation = useUpdateCase();
  const addNoteMutation = useAddNote();
  const { data: flagTypes = [] } = useFlagTypes();
  const { canEdit } = usePermission("Case", "CaseManagement");

  useEffect(() => {
    params.then((resolvedParams) => {
      setCaseId(resolvedParams.id);
    });
  }, [params]);

  const { data: caseData, isLoading: isLoadingCase } = useCaseById(caseId, !!caseId);
  const { data: caseHistory = [], isLoading: isLoadingHistory } = useCaseHistory(caseId, !!caseId);

  useEffect(() => {
    if (caseData) {
      // Map API status to display status
      const statusLower = caseData.status.toLowerCase();
      let displayStatus = "In Progress";
      if (statusLower === "in_progress" || statusLower === "inprogress") {
        displayStatus = "In Progress";
      } else if (statusLower === "resolved") {
        displayStatus = "Resolved";
      } else if (statusLower === "closed") {
        displayStatus = "Closed";
      } else if (statusLower === "open") {
        displayStatus = "Open";
      }
      setStatus(displayStatus);
      setOriginalStatus(displayStatus);
    }
  }, [caseData]);

  const handleUpdateCase = async () => {
    if (!caseId) return;

    // Map display status back to API status
    let apiStatus = "open";
    if (status === "In Progress") apiStatus = "in_progress";
    else if (status === "Resolved") apiStatus = "resolved";
    else if (status === "Closed") apiStatus = "closed";

    const statusChanged = status !== originalStatus;
    const hasNote = newNote.trim().length > 0;

    try {
      // Scenario 1: Update status only (no note)
      if (statusChanged && !hasNote) {
        await updateCaseMutation.mutateAsync({
          caseId,
          data: {
            status: apiStatus,
          },
        });
        setOriginalStatus(status); // Update original status after successful update
      }
      // Scenario 2: Update status with note
      else if (statusChanged && hasNote) {
        await updateCaseMutation.mutateAsync({
          caseId,
          data: {
            status: apiStatus,
            note: newNote.trim(),
          },
        });
        setNewNote("");
        setOriginalStatus(status); // Update original status after successful update
      }
      // Scenario 3: Add note only (no status change)
      else if (!statusChanged && hasNote) {
        await updateCaseMutation.mutateAsync({
          caseId,
          data: {
            note: newNote.trim(),
          },
        });
        setNewNote("");
      }
      // If nothing changed, do nothing
      else {
        return;
      }
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  const handleAddNoteOnly = async () => {
    if (!caseId || !newNote.trim()) return;

    try {
      // Scenario 4: Add note separately using POST endpoint
      await addNoteMutation.mutateAsync({
        caseId,
        data: {
          content: newNote.trim(),
        },
      });
      setNewNote("");
    } catch (error) {
      // Error is handled by the mutation
    }
  };

  if (!caseId || isLoadingCase) {
    return (
      <>
        <Header>
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/admin/cases")}
              className="cursor-pointer"
            >
              <CircleChevronLeft className="h-4 w-4" />
            </button>
            <h1 className="font-semibold text-lg text-foreground dark:text-foreground">
              Case Details
            </h1>
          </div>
        </Header>
        <div className="w-full min-h-screen bg-white dark:bg-background">
          <div className="w-full px-6 py-6">
            <div className="max-w-5xl">
              <div className="flex items-center justify-center py-12">
                <p className="text-gray-500">Loading...</p>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (!caseData) {
    return (
      <>
        <Header>
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/admin/cases")}
              className="cursor-pointer"
            >
              <CircleChevronLeft className="h-4 w-4" />
            </button>
            <h1 className="font-semibold text-lg text-foreground dark:text-foreground">
              Case Details
            </h1>
          </div>
        </Header>
        <div className="w-full min-h-screen bg-white dark:bg-background">
          <div className="w-full px-6 py-6">
            <div className="max-w-5xl">
              <div className="flex items-center justify-center py-12">
                <p className="text-red-500">Case not found</p>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  const learnerName = caseData.learner
    ? `${caseData.learner.firstName} ${caseData.learner.lastName}`
    : "Unknown Learner";

  const course = caseData.course?.title || "Unknown Course";

  // Handle both string (id/name) and object (with id and name) formats
  const flagTypeValue = typeof caseData.flagType === 'object' 
    ? (caseData.flagType.flagTypeId || caseData.flagType.id || caseData.flagType.name || "")
    : caseData.flagType;
  
  const flagType = flagTypes.find((ft: any) => 
    ft.flagTypeId === flagTypeValue || 
    ft.name === flagTypeValue ||
    (typeof caseData.flagType === 'object' && (
      ft.flagTypeId === caseData.flagType.flagTypeId ||
      ft.flagTypeId === caseData.flagType.id ||
      ft.name === caseData.flagType.name
    ))
  );
  
  let flagTypeLabel = "Unknown";
  
  if (flagType) {
    flagTypeLabel = flagType.label;
  } else if (caseData.flagType) {
    // If it's an object, try to use the name or label
    if (typeof caseData.flagType === 'object') {
      flagTypeLabel = caseData.flagType.label || caseData.flagType.name || "Unknown";
    } else if (typeof caseData.flagType === "string" && caseData.flagType.includes("_")) {
      // If it's a name string (contains underscores), format it
      flagTypeLabel = caseData.flagType
        .split("_")
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
    } else {
      // Otherwise it's likely a UUID, just show "Unknown"
      flagTypeLabel = "Unknown";
    }
  }

  const dateOpened = caseData.createdAt
    ? format(new Date(caseData.createdAt), "MMM, dd yyyy")
    : "Unknown";

  // Sort history by date (newest first)
  const sortedHistory = Array.isArray(caseHistory) 
    ? [...caseHistory].sort((a, b) => {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      })
    : [];

  // Format status text: capitalize first word and replace underscores with spaces
  const formatStatusText = (text: string): string => {
    return text
      .split(" ")
      .map((word) => {
        // Replace underscores with spaces
        const words = word.replace(/_/g, " ").split(" ");
        // Capitalize each word
        return words
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
          .join(" ");
      })
      .join(" ");
  };

  const getNoteTypeLabel = (noteType: string, user?: { firstName: string; lastName: string }) => {
    switch (noteType) {
      case "flag_raised":
        return "Flag Raised by Instructor";
      case "status_change":
        return "Status Changed";
      case "note":
      case "note_added":
        return user ? `Note Added by ${user.firstName} ${user.lastName}` : "Note Added";
      case "reviewed":
        return "Coach Reviewed Case";
      default:
        return "Note";
    }
  };

  const getNoteDotColor = (noteType: string) => {
    switch (noteType) {
      case "note":
      case "note_added":
        return "bg-blue-500";
      case "flag_raised":
        return "bg-red-500";
      case "status_change":
      case "reviewed":
        return "bg-gray-500";
      default:
        return "bg-gray-400";
    }
  };

  return (
    <>
      <Header>
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push("/admin/cases")}
            className="cursor-pointer"
          >
            <CircleChevronLeft className="h-4 w-4" />
          </button>
          <h1 className="font-semibold text-lg text-foreground dark:text-foreground">
            Case Details
          </h1>
        </div>
      </Header>

      <div className="w-full min-h-screen bg-white dark:bg-background">
        <div className="w-full px-6 py-6">
          <div className="max-w-5xl">
            {/* Case Information Section */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                Case Information
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Learner Name
                  </div>
                  <div className="text-base text-gray-900 dark:text-gray-100">
                    {learnerName}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Course
                  </div>
                  <div className="text-base text-gray-900 dark:text-gray-100">
                    {course}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Issue
                  </div>
                  <div className="text-base text-gray-900 dark:text-gray-100">
                    {flagTypeLabel}
                  </div>
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
                    Date Opened
                  </div>
                  <div className="text-base text-gray-900 dark:text-gray-100">
                    {dateOpened}
                  </div>
                </div>
              </div>
            </div>

            {/* Flag Details Section */}
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 mb-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                  <span className="text-gray-600 dark:text-gray-400 text-sm">F</span>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                    Flag Raised by Instructor
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {caseData.description}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                    {caseData.createdAt
                      ? format(new Date(caseData.createdAt), "dd MMM yyyy, hh:mm a")
                      : "Unknown date"}
                  </p>
                </div>
              </div>
            </div>

          {/* Note & Action Section */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 mb-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
              Note & Action
            </h2>
            <div className="space-y-6">
              {isLoadingHistory ? (
                <div className="text-sm text-gray-500">Loading history...</div>
              ) : sortedHistory.length === 0 ? (
                <div className="text-sm text-gray-500">No history available</div>
              ) : (
                sortedHistory.map((note) => (
                  <div key={note.noteId} className="flex items-start gap-4">
                    {/* Dot */}
                    <div className="flex-shrink-0 mt-1.5">
                      <div className={`w-3 h-3 rounded-full ${getNoteDotColor(note.noteType)}`} />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        {getNoteTypeLabel(note.noteType, note.user)}
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {note.noteType === "status_change" 
                          ? formatStatusText(note.content)
                          : note.content}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-500 mt-1">
                        {format(new Date(note.createdAt), "dd MMM yyyy, hh:mm a")}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

            {/* Add New Note Section - Only show if user can edit */}
            {canEdit && (
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 mb-6">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-3">
                  Add New Note
                </h3>
                <Textarea
                  placeholder="Enter note here..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  className="min-h-[100px]"
                />
              </div>
            )}

            {/* Status Section - Only show if user can edit */}
            {canEdit && (
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 mb-6">
                <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-4">
                  Status
                </h3>
                <RadioGroup value={status} onValueChange={setStatus} className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="In Progress" id="InProgress" />
                    <Label htmlFor="InProgress" className="cursor-pointer">
                      In Progress
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="Resolved" id="Resolved" />
                    <Label htmlFor="Resolved" className="cursor-pointer">
                      Resolved
                    </Label>
                  </div>
                  <div className="flex items-center space-x-3">
                    <RadioGroupItem value="Closed" id="Closed" />
                    <Label htmlFor="Closed" className="cursor-pointer">
                      Closed
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            )}

            {/* Share Case Detail Checkbox - Only show if user can edit */}
            {canEdit && (
              <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-6 mb-6">
                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="share-case"
                    checked={shareWithInstructor}
                    onCheckedChange={(checked) => setShareWithInstructor(checked === true)}
                  />
                  <Label
                    htmlFor="share-case"
                    className="text-sm font-semibold text-gray-900 dark:text-gray-100 cursor-pointer"
                  >
                    Share Case detail with Instructor
                  </Label>
                </div>
              </div>
            )}

            {/* Action Buttons - Only show if user can edit */}
            {canEdit && (
              <div className="flex justify-end gap-3">
                {newNote.trim() && (
                  <Button
                    onClick={handleAddNoteOnly}
                    disabled={addNoteMutation.isPending}
                    variant="outline"
                    className="border-gray-300 dark:border-gray-600"
                  >
                    {addNoteMutation.isPending ? "Adding..." : "Add Note"}
                  </Button>
                )}
                <Button
                  onClick={handleUpdateCase}
                  disabled={updateCaseMutation.isPending || addNoteMutation.isPending}
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {updateCaseMutation.isPending ? "Updating..." : "Update Case"}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default function CaseDetailsPage({ params }: CaseDetailsPageProps) {
  return (
    <CaseManagementRouteGuard>
      <CaseDetailsPageContent params={params} />
    </CaseManagementRouteGuard>
  );
}

