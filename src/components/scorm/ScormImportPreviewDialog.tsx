"use client";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { SCORMValidationResult } from "@/services/scorm-import-api";
import { CheckCircle, Clock, FileText, Folder } from "lucide-react";

interface ScormImportPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  validationResult: SCORMValidationResult | null;
  importOption: "draft" | "publish";
  onImportOptionChange: (option: "draft" | "publish") => void;
  onCompleteImport: () => void;
  isCompleting: boolean;
}

export function ScormImportPreviewDialog({
  open,
  onOpenChange,
  validationResult,
  importOption,
  onImportOptionChange,
  onCompleteImport,
  isCompleting,
}: ScormImportPreviewDialogProps) {
  if (!validationResult) return null;

  const { preview, scormVersion, isValid } = validationResult;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl" showCloseButton={false}>
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Import Preview
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Import Progress Section */}
          <div className="bg-blue-50 rounded-lg p-6 border border-blue-100">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Clock className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-gray-900">
                    Import Progress
                  </h3>
                  <p className="text-sm text-gray-600">
                    Validation completed successfully
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-blue-600">10%</div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: "10%" }}
              />
            </div>
          </div>

          {/* Course Preview Section */}
          <div className="space-y-4">
            <h4 className="text-base font-semibold text-gray-900">
              Course Preview
            </h4>

            {/* Course Title */}
            <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-gray-200">
                  <FileText className="h-5 w-5 text-gray-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
                    Course Title
                  </p>
                  <h5 className="text-base font-semibold text-gray-900 break-words">
                    {preview.title}
                  </h5>
                </div>
              </div>
            </div>

            {/* Course Stats */}
            <div className="grid grid-cols-2 gap-4">
              {/* Total Modules */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-gray-200">
                    <Folder className="h-5 w-5 text-gray-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">
                      Total Modules
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {preview.totalModules}
                    </p>
                  </div>
                </div>
              </div>

              {/* SCORM Version */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-gray-200">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide">
                      SCORM Version
                    </p>
                    <p className="text-2xl font-bold text-gray-900">
                      {scormVersion}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Validation Status */}
            {isValid && (
              <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0" />
                <span className="text-sm text-green-800 font-medium">
                  Package validated successfully and ready to import
                </span>
              </div>
            )}
          </div>

          {/* Import Options Section */}
          <div className="space-y-3">
            <h4 className="text-base font-semibold text-gray-900">
              Import Options
            </h4>
            <RadioGroup
              value={importOption}
              onValueChange={(value) =>
                onImportOptionChange(value as "draft" | "publish")
              }
              className="flex items-center gap-4 p-4 border border-gray-200 rounded-lg bg-gray-50"
            >
              <div className="flex items-center space-x-2 cursor-pointer">
                <RadioGroupItem value="draft" id="preview-draft" />
                <label
                  htmlFor="preview-draft"
                  className="text-sm text-gray-700 cursor-pointer whitespace-nowrap"
                >
                  Save as draft
                </label>
              </div>
              <div className="flex items-center space-x-2 cursor-pointer">
                <RadioGroupItem value="publish" id="preview-publish" />
                <label
                  htmlFor="preview-publish"
                  className="text-sm text-gray-700 cursor-pointer whitespace-nowrap"
                >
                  Publish immediately
                </label>
              </div>
            </RadioGroup>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center pt-2">
            <Button
              onClick={onCompleteImport}
              disabled={isCompleting}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-2.5 rounded-md font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isCompleting ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Processing...
                </div>
              ) : (
                "Complete Import"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

