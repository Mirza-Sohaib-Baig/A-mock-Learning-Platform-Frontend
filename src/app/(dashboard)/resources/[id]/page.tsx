"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useDislikeResource, useDownloadPackage, useFavoriteResource, useLearnerResource, useLikeResource } from "@/hooks/use-learner-resources";
import { format } from "date-fns";
import { ArrowLeft, BookOpen, Calendar, Crown, Download, Eye, File, FileText, Heart, Image, ThumbsDown, ThumbsUp, User, Video } from "lucide-react";
import { useParams, useRouter } from "next/navigation";

export default function ResourceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const resourceId = params.id as string;

  const { data: resource, isLoading, error } = useLearnerResource(resourceId);
  const likeResource = useLikeResource();
  const dislikeResource = useDislikeResource();
  const favoriteResource = useFavoriteResource();
  const downloadPackage = useDownloadPackage();

  const getFormatIcon = (format: string) => {
    switch (format.toLowerCase()) {
      case 'article':
      case 'document':
        return <FileText className="h-6 w-6 text-blue-600" />;
      case 'video':
        return <Video className="h-6 w-6 text-red-600" />;
      case 'image':
        return <Image className="h-6 w-6 text-green-600" />;
      default:
        return <File className="h-6 w-6 text-gray-600" />;
    }
  };

  const handleLike = async () => {
    if (!resource) return;
    try {
      await likeResource.mutateAsync(resource.resourceId);
    } catch (error) {
      console.error('Error liking resource:', error);
    }
  };

  const handleDislike = async () => {
    if (!resource) return;
    try {
      await dislikeResource.mutateAsync(resource.resourceId);
    } catch (error) {
      console.error('Error disliking resource:', error);
    }
  };

  const handleFavorite = async () => {
    if (!resource) return;
    try {
      await favoriteResource.mutateAsync(resource.resourceId);
    } catch (error) {
      console.error('Error favoriting resource:', error);
    }
  };



  const handleDownload = async () => {
    if (!resource) return;
    try {
      await downloadPackage.mutateAsync(resource.resourceId);
    } catch (error) {
      console.error('Error downloading resource:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="h-64 bg-gray-200 rounded mb-6"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="space-y-2">
                <div className="h-4 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
            <div>
              <div className="h-48 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !resource) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Resource Not Found</h1>
          <p className="text-gray-600 mb-6">The resource you're looking for doesn't exist or has been removed.</p>
          <Button onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex">
      {/* Left Side - Hero + Content (3/4 width) */}
      <div className="flex-1 w-3/4">
        {/* Header Section - Dark container with white content card */}
        <div className="relative px-4 py-6" style={{ backgroundColor: '#333333' }}>
          <div className="max-w-6xl mx-auto">
            <div className="bg-white rounded-2xl overflow-hidden shadow-lg">
              <div className="flex">
                {/* Left: Content Area */}
                <div className="w-1/2 p-8 flex flex-col justify-center relative">
                  {/* Crown icon - top left of content area */}
                  <div className="absolute top-4 left-8 w-8 h-8 bg-black rounded-full flex items-center justify-center">
                    <Crown className="h-4 w-4 text-yellow-400 fill-current" />
                  </div>
                  
                  <h1 className="text-3xl font-bold text-gray-900 mb-6">
                    {resource.title}
                  </h1>
                  <div className="flex items-center gap-2 mb-6">
                    <Badge className="bg-blue-100 text-blue-700 text-sm px-3 py-1">
                      Article
                    </Badge>
                    <Badge className="bg-blue-100 text-blue-700 text-sm px-3 py-1">
                      For Business
                    </Badge>
                  </div>
                  <p className="text-gray-600 leading-relaxed">
                    {resource.content ? (
                      <div dangerouslySetInnerHTML={{ __html: resource.content.substring(0, 200) + '...' }} />
                    ) : (
                      "The SQL Murder Mystery is an interactive and gamified experience designed to teach SQL in a realistic context..."
                    )}
                  </p>
                  
                  {/* Heart Button - bottom left of content area */}
                  <button
                    className={`absolute bottom-4 left-8 w-12 h-12 rounded-full bg-white shadow-lg border border-gray-200 flex items-center justify-center transition-colors ${
                      resource.userInteractions.isFavorited 
                        ? 'text-red-500' 
                        : 'text-gray-600 hover:text-red-400'
                    }`}
                    onClick={handleFavorite}
                    disabled={favoriteResource.isPending}
                  >
                    <Heart className={`h-5 w-5 ${resource.userInteractions.isFavorited ? 'fill-current' : ''}`} />
                  </button>
                </div>
                
                  {/* Right: Image Area */}
                  <div className="w-1/2 relative p-6">
                    <div className="h-64 bg-gradient-to-br from-orange-100 via-yellow-50 to-red-50 flex items-center justify-center relative rounded-lg">
                    {/* Books and educational items like in Figma */}
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-8xl">📚</div>
                    </div>
                    
                    
                  </div>
                </div>
              </div>
                </div>
              </div>
            </div>

        {/* Main Content */}
        <div className="max-w-4xl mx-auto px-8 py-8 space-y-8">
            {/* Introduction Section */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Introduction</h2>
              <div className="prose prose-lg max-w-none text-gray-700">
                {resource.content ? (
                  <div dangerouslySetInnerHTML={{ __html: resource.content }} />
                ) : (
                  <p>
                    The SQL Murder Mystery is an interactive and gamified experience designed to teach SQL in a realistic context. Instead of
                    dry queries, you're presented with a case — a crime — and you must navigate a city's crime records, phone logs,
                    interviews, and courthouse entries using SQL queries. This transforms passive learning into active investigation, where
                    each table is a clue, and each query brings you closer to the truth.
                  </p>
                )}
              </div>
            </section>

            {/* Technical Resources Section */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Technical Resources</h2>
              <div className="prose prose-lg max-w-none text-gray-700">
                <p>
                  Tables as Knowledge Assets. From a resource theory standpoint, every table — be it crime_scene_reports, interviews, or
                  person — is a data resource that holds potential value. However, the key lies in how efficiently you extract and link these
                  resources. SQL operations like JOIN, WHERE, and GROUP BY become resource-access tools, enabling knowledge
                  construction through precise filtering and contextual cross-referencing.
                </p>
             </div>
            </section>

            {/* Cognitive Resource Use Section */}
            <section>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Cognitive Resource Use</h2>
              <div className="prose prose-lg max-w-none text-gray-700">
                <p>
                  Queries as Cognitive Strategy Players must strategically manage cognitive resources by forming hypotheses and testing
                  them through iterative querying. This is where the theory applies at a cognitive level: attention, memory, and logical
                         </p>
                       </div>
            </section>
                     </div>
                   </div>

      {/* Right Sidebar - 1/4 width, Full Height */}
      <div className="w-1/4 bg-gray-50 border-l border-gray-200 min-h-screen p-6 space-y-6">
            {/* Related Resources */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Related Resources</h3>
              <div className="space-y-3">
                {/* Mock Related Resources */}
                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:shadow-sm transition-shadow cursor-pointer">
                  <img src="/api/placeholder/48/48" alt="" className="w-12 h-12 rounded object-cover" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm text-gray-900 truncate">Computer Vision Tutorial..</h4>
                    <p className="text-xs text-gray-500">This Scikit-learn projects tutorial introduces the basics of computer..</p>
               </div>
                  <ArrowLeft className="h-4 w-4 text-gray-400 rotate-180" />
        </div>

                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:shadow-sm transition-shadow cursor-pointer">
                  <img src="/api/placeholder/48/48" alt="" className="w-12 h-12 rounded object-cover" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm text-gray-900 truncate">Networking Tips to Expand..</h4>
                    <p className="text-xs text-gray-500">Nine practical tips to create a network that supports your career..</p>
                    </div>
                  <ArrowLeft className="h-4 w-4 text-gray-400 rotate-180" />
                  </div>

                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:shadow-sm transition-shadow cursor-pointer">
                  <img src="/api/placeholder/48/48" alt="" className="w-12 h-12 rounded object-cover" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm text-gray-900 truncate">HTML Responsive Web Design</h4>
                    <p className="text-xs text-gray-500">An introductory tutorial on creating web pages that look good..</p>
                    </div>
                  <ArrowLeft className="h-4 w-4 text-gray-400 rotate-180" />
                  </div>

                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:shadow-sm transition-shadow cursor-pointer">
                  <img src="/api/placeholder/48/48" alt="" className="w-12 h-12 rounded object-cover" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm text-gray-900 truncate">Goal Setting Templates..</h4>
                    <p className="text-xs text-gray-500">Templates and worksheets to facilitate structured goal-setting..</p>
                    </div>
                  <ArrowLeft className="h-4 w-4 text-gray-400 rotate-180" />
                  </div>
                </div>
              </div>

            {/* Related Courses */}
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Related Courses</h3>
              <div className="space-y-3">
                {/* Mock Related Courses */}
                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:shadow-sm transition-shadow cursor-pointer">
                  <img src="/api/placeholder/48/48" alt="" className="w-12 h-12 rounded object-cover" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm text-gray-900 truncate">Test Curriculum</h4>
                    <p className="text-xs text-gray-500">This is a test curriculum course for demonstration purposes.</p>
                  </div>
                  <ArrowLeft className="h-4 w-4 text-gray-400 rotate-180" />
                </div>

                <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200 hover:shadow-sm transition-shadow cursor-pointer">
                  <img src="/api/placeholder/48/48" alt="" className="w-12 h-12 rounded object-cover" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm text-gray-900 truncate">Software Engineering</h4>
                    <p className="text-xs text-gray-500">Full Stack Software Engineering Course</p>
                  </div>
                  <ArrowLeft className="h-4 w-4 text-gray-400 rotate-180" />
                </div>
              </div>
        </div>
      </div>
    </div>
  );
} 