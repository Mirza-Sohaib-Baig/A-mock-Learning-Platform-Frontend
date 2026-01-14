"use client";

import React, { use } from "react";
import { useRouter } from "next/navigation";
import { format } from "date-fns";
import { 
  ArrowLeft, 
  Eye, 
  Download, 
  Calendar, 
  User, 
  Tag, 
  FileText, 
  Image as ImageIcon,
  ExternalLink,
  Clock,
  BookOpen,
  Loader2,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Header } from "@/components/header";
import { LoadingOverlay } from "../../_components/loading-overlay";
import { useResource, useIncrementDownload } from "@/hooks/use-resources";
import { toast } from "sonner";

interface ResourceDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

// Helper function to decode HTML entities and ensure proper HTML rendering
const decodeHtmlContent = (html: string | null | undefined): string => {
  if (!html) return '';
  
  // If running in browser, use DOM to decode HTML entities
  if (typeof window !== 'undefined') {
    const textarea = document.createElement('textarea');
    textarea.innerHTML = html;
    let decoded = textarea.value;
    
    // Check if content is double-encoded and decode again if needed
    let previousDecoded = decoded;
    let iterations = 0;
    while ((decoded.includes('&lt;') || decoded.includes('&gt;') || decoded.includes('&amp;')) && iterations < 3) {
      textarea.innerHTML = decoded;
      decoded = textarea.value;
      if (decoded === previousDecoded) break; // No change, stop
      previousDecoded = decoded;
      iterations++;
    }
    
    return decoded;
  }
  
  // Fallback for SSR: decode common HTML entities
  let decoded = html;
  decoded = decoded.replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  decoded = decoded.replace(/&amp;/g, '&');
  decoded = decoded.replace(/&quot;/g, '"');
  decoded = decoded.replace(/&#39;/g, "'");
  decoded = decoded.replace(/&nbsp;/g, ' ');
  decoded = decoded.replace(/&#x27;/g, "'");
  decoded = decoded.replace(/&#x2F;/g, '/');
  
  return decoded;
};

export default function ResourceDetailPage({ params }: ResourceDetailPageProps) {
  const router = useRouter();
  const { id } = use(params);
  
  const { data: resource, isLoading, error } = useResource(id);
  const incrementDownload = useIncrementDownload();

  const handleDownload = () => {
    incrementDownload.mutate(id, {
      onSuccess: () => {
      },
      onError: (error) => {
        toast.error("Failed to increment download count");
        console.error("Download error:", error);
      },
    });
  };

  const handleAttachmentDownload = (attachment: any) => {
    if (attachment.url) {
      window.open(attachment.url, '_blank');
    }
  };



  const formatFileSize = (bytes: string) => {
    const size = parseInt(bytes);
    if (size === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(size) / Math.log(k));
    return parseFloat((size / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFormatIcon = (format: string) => {
    switch (format.toLowerCase()) {
      case 'pdf':
        return <FileText className="h-4 w-4" />;
      case 'video':
        return <ExternalLink className="h-4 w-4" />;
      case 'link':
        return <ExternalLink className="h-4 w-4" />;
      case 'document':
        return <FileText className="h-4 w-4" />;
      case 'article':
        return <BookOpen className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getCategoryColor = (color: string | null) => {
    if (!color) return { bg: '#f3f4f6', text: '#374151' };
    
    const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
    if (!hexRegex.test(color)) {
      return { bg: '#f3f4f6', text: '#374151' };
    }
    
    const hex = color.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    
    return {
      bg: color,
      text: brightness > 128 ? '#000000' : '#ffffff'
    };
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="relative mx-auto mb-4">
            <div className="w-8 h-8 rounded-full border-2 border-gray-300"></div>
            <div className="absolute inset-0 w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin"></div>
          </div>
          <p className="text-gray-600">Loading resource details...</p>
        </div>
      </div>
    );
  }

  if (error || !resource) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Resource</h3>
          <p className="text-gray-600 mb-4">
            {error ? "Failed to load resource details. Please try again." : "Resource not found."}
          </p>
          <Button onClick={() => router.push("/instructor/resources")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Resources
          </Button>
        </div>
      </div>
    );
  }

  const categoryColors = getCategoryColor(resource.category.color);

  return (
    <>
      <LoadingOverlay 
        isVisible={isLoading} 
        message="Loading resource details..." 
      />
      <Header>
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/instructor/resources")}
            className="text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Resources
          </Button>
          <div>
            <h5 className="font-semibold text-base text-black">Resource Details</h5>
          </div>
        </div>
      </Header>
      
      <div className="p-6 bg-gray-50">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Resource Information */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                  {getFormatIcon(resource.format)}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">{resource.title}</h3>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <Tag className="h-4 w-4 text-gray-500" />
                      <Badge 
                        variant="secondary" 
                        className="text-xs"
                        style={{ 
                          backgroundColor: categoryColors.bg,
                          color: categoryColors.text
                        }}
                      >
                        {resource.category.name}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      {getFormatIcon(resource.format)}
                      <span className="text-sm text-gray-600 capitalize">{resource.format}</span>
                    </div>
                  </div>
                                     <div className="flex items-center gap-2">
                     <Badge 
                       variant={resource.isActive ? "default" : "secondary"}
                       className={resource.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}
                     >
                       {resource.isActive ? "Active" : "Inactive"}
                     </Badge>
                   </div>
                </div>
              </div>
            </div>

            {/* Content Section */}
            {resource.content && (
              <>
                <style dangerouslySetInnerHTML={{ __html: `
                  .resource-content-html h1 {
                    font-size: 2.25rem;
                    font-weight: 700;
                    margin-top: 0;
                    margin-bottom: 0.5rem;
                    color: rgb(17 24 39);
                  }
                  .resource-content-html h2 {
                    font-size: 1.875rem;
                    font-weight: 600;
                    margin-top: 1.5rem;
                    margin-bottom: 0.5rem;
                    color: rgb(17 24 39);
                  }
                  .resource-content-html h3 {
                    font-size: 1.5rem;
                    font-weight: 600;
                    margin-top: 1.25rem;
                    margin-bottom: 0.5rem;
                    color: rgb(17 24 39);
                  }
                  .resource-content-html h4 {
                    font-size: 1.25rem;
                    font-weight: 600;
                    margin-top: 1rem;
                    margin-bottom: 0.5rem;
                    color: rgb(17 24 39);
                  }
                  .resource-content-html p {
                    margin-top: 1rem;
                    margin-bottom: 1rem;
                    color: rgb(55 65 81);
                    line-height: 1.75;
                  }
                  .resource-content-html ul, .resource-content-html ol {
                    margin-top: 1rem;
                    margin-bottom: 1rem;
                    padding-left: 1.5rem;
                    color: rgb(55 65 81);
                  }
                  .resource-content-html li {
                    margin-top: 0.5rem;
                    margin-bottom: 0.5rem;
                  }
                  .resource-content-html blockquote {
                    border-left: 4px solid rgb(59 130 246);
                    padding-left: 1rem;
                    font-style: italic;
                    margin-top: 1rem;
                    margin-bottom: 1rem;
                    color: rgb(55 65 81);
                  }
                  .resource-content-html img {
                    max-width: 100%;
                    height: auto;
                    border-radius: 0.5rem;
                    margin-top: 1rem;
                    margin-bottom: 1rem;
                  }
                  .resource-content-html a {
                    color: rgb(37 99 235);
                    text-decoration: none;
                  }
                  .resource-content-html a:hover {
                    text-decoration: underline;
                  }
                  .resource-content-html strong {
                    font-weight: 700;
                    color: rgb(17 24 39);
                  }
                  .resource-content-html code {
                    background-color: rgb(243 244 246);
                    padding: 0.125rem 0.25rem;
                    border-radius: 0.25rem;
                    font-size: 0.875rem;
                  }
                  .resource-content-html pre {
                    background-color: rgb(17 24 39);
                    color: rgb(243 244 246);
                    padding: 1rem;
                    border-radius: 0.5rem;
                    overflow-x: auto;
                    margin-top: 1rem;
                    margin-bottom: 1rem;
                  }
                  .resource-content-html table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 1rem;
                    margin-bottom: 1rem;
                  }
                  .resource-content-html th, .resource-content-html td {
                    border: 1px solid rgb(209 213 219);
                    padding: 0.5rem;
                  }
                  .resource-content-html th {
                    background-color: rgb(249 250 251);
                    font-weight: 600;
                  }
                  .resource-content-html figure {
                    margin-top: 1rem;
                    margin-bottom: 1rem;
                  }
                ` }} />
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Content</h4>
                  <div 
                    className="resource-content-html max-w-none"
                    style={{ lineHeight: '1.75' }}
                    dangerouslySetInnerHTML={{ __html: decodeHtmlContent(resource.content) }}
                  />
                </div>
              </>
            )}

            {/* Attachments Section */}
            {resource.attachments && resource.attachments.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Attachments</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {resource.attachments.map((attachment) => (
                    <div
                      key={attachment.attachmentId}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                                           <div className="flex items-start gap-3">
                       <div className="flex-shrink-0">
                                                   {attachment.type === 'image' ? (
                            <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden">
                              <img 
                                src={attachment.directUrl || attachment.staticUrl || attachment.url} 
                                alt={attachment.originalName}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const target = e.currentTarget as HTMLImageElement;
                                  target.style.display = 'none';
                                  const fallback = target.nextElementSibling as HTMLElement;
                                  if (fallback) {
                                    fallback.style.display = 'flex';
                                  }
                                }}
                              />
                              <div className="w-full h-full bg-gray-100 rounded-lg flex items-center justify-center" style={{ display: 'none' }}>
                                <ImageIcon className="h-6 w-6 text-gray-600" />
                              </div>
                            </div>
                          ) : (
                           <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center">
                             <FileText className="h-6 w-6 text-blue-600" />
                           </div>
                         )}
                       </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-sm font-medium text-gray-900 truncate">
                            {attachment.originalName}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {formatFileSize(attachment.fileSize)}
                          </div>
                          <div className="text-xs text-gray-500">
                            Downloads: {attachment.downloadCount}
                          </div>
                        </div>
                      </div>
                      {attachment.url && (
                        <div className="mt-3 flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => window.open(attachment.url, '_blank')}
                          >
                            <ExternalLink className="h-3 w-3 mr-1" />
                            View
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => handleAttachmentDownload(attachment)}
                          >
                            <Download className="h-3 w-3 mr-1" />
                            Download
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Resource Information */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Resource Information</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <User className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Uploaded By</p>
                    <p className="text-gray-900">{resource.uploadedBy.firstName} {resource.uploadedBy.lastName}</p>
                    <p className="text-sm text-gray-600">{resource.uploadedBy.email}</p>
                  </div>
                </div>
                
                {resource.course && (
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-4 w-4 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Related Course</p>
                      <p className="text-gray-900">{resource.course.title}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <Tag className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Category</p>
                    <p className="text-gray-900">{resource.category.name}</p>
                    {resource.category.description && (
                      <p className="text-sm text-gray-600">{resource.category.description}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <FileText className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Format</p>
                    <p className="text-gray-900 capitalize">{resource.format}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Statistics */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Statistics</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Eye className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Views</p>
                    <p className="text-lg font-semibold text-gray-900">{resource.viewCount}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Download className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Downloads</p>
                    <p className="text-lg font-semibold text-gray-900">{resource.downloadCount}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* System Information */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">System Information</h4>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Calendar className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Created</p>
                    <p className="text-gray-900">{format(new Date(resource.createdAt), "MMM dd, yyyy")}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Last Updated</p>
                    <p className="text-gray-900">{format(new Date(resource.updatedAt), "MMM dd, yyyy")}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-500 mb-1">Resource ID</p>
                  <p className="text-xs font-mono text-gray-600 break-all">{resource.resourceId}</p>
                </div>
              </div>
            </div>
          </div>
                 </div>
       </div>

             </>
    );
  }




