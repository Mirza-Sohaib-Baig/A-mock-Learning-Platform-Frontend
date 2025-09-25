"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Certificate, CertificateService, CertificateUtils } from "@/services/certificate-service";
import {
    Award,
    Calendar,
    Clock,
    Copy,
    Download,
    ExternalLink,
    Facebook,
    Linkedin,
    Share2,
    Twitter
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface CertificateDisplayProps {
  certificate: Certificate;
  onDownload?: (certificate: Certificate) => void;
  onShare?: (certificate: Certificate, platform: string) => void;
  showActions?: boolean;
  className?: string;
}

export function CertificateDisplay({
  certificate,
  onDownload,
  onShare,
  showActions = true,
  className
}: CertificateDisplayProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [showShareOptions, setShowShareOptions] = useState(false);

  const formattedData = CertificateUtils.formatCertificateData(certificate);

  const handleDownload = async () => {
    if (onDownload) {
      onDownload(certificate);
      return;
    }

    setIsDownloading(true);
    try {
      const blob = await CertificateService.downloadCertificate(certificate.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificate-${certificate.certificateNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Certificate downloaded successfully!');
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download certificate');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = async (platform: string) => {
    if (onShare) {
      onShare(certificate, platform);
      return;
    }

    setIsSharing(true);
    try {
      const shareData = await CertificateService.shareCertificate(certificate.id, platform as any);
      
      if (platform === 'linkedin') {
        window.open(shareData.shareUrl, '_blank');
      } else if (platform === 'twitter') {
        window.open(shareData.shareUrl, '_blank');
      } else if (platform === 'facebook') {
        window.open(shareData.shareUrl, '_blank');
      }
      
      toast.success(`Certificate shared on ${platform}!`);
    } catch (error) {
      console.error('Share error:', error);
      toast.error(`Failed to share on ${platform}`);
    } finally {
      setIsSharing(false);
      setShowShareOptions(false);
    }
  };

  const copyVerificationLink = () => {
    navigator.clipboard.writeText(certificate.verificationUrl);
    toast.success('Verification link copied to clipboard!');
  };

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Certificate Card */}
      <Card className="border-2 border-primary/20">
        <CardHeader className="text-center pb-4">
          <div className="flex items-center justify-center mb-4">
            <Award className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold">Certificate of Completion</CardTitle>
          <p className="text-muted-foreground">
            This certifies that
          </p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Learner Name */}
          <div className="text-center">
            <h3 className="text-3xl font-bold text-primary mb-2">
              {formattedData.displayName}
            </h3>
            <p className="text-lg text-muted-foreground">
              has successfully completed
            </p>
          </div>

          {/* Course Information */}
          <div className="text-center space-y-2">
            <h4 className="text-xl font-semibold">{certificate.courseTitle}</h4>
            <div className="flex items-center justify-center space-x-4 text-sm text-muted-foreground">
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-1" />
                {formattedData.displayDate}
              </div>
              <div className="flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                {formattedData.displayTime}
              </div>
            </div>
          </div>

          {/* Performance Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-primary">
                {formattedData.displayScore}
              </div>
              <div className="text-sm text-muted-foreground">Final Score</div>
            </div>
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-primary">
                {formattedData.displayGrade}
              </div>
              <div className="text-sm text-muted-foreground">Grade</div>
            </div>
          </div>

          {/* Certificate Details */}
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Certificate Number:</span>
              <span className="font-mono">{certificate.certificateNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Issue Date:</span>
              <span>{new Date(certificate.issueDate).toLocaleDateString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status:</span>
              <Badge variant={certificate.status === 'issued' ? 'default' : 'secondary'}>
                {certificate.status}
              </Badge>
            </div>
          </div>

          {/* Verification */}
          <div className="border-t pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Verification Code</p>
                <p className="text-xs text-muted-foreground">
                  Use this code to verify the certificate
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                  {certificate.verificationCode}
                </code>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={copyVerificationLink}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      {showActions && (
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={handleDownload}
            disabled={isDownloading}
            className="flex-1"
          >
            <Download className="h-4 w-4 mr-2" />
            {isDownloading ? 'Downloading...' : 'Download PDF'}
          </Button>
          
          <div className="relative">
            <Button
              variant="outline"
              onClick={() => setShowShareOptions(!showShareOptions)}
              disabled={isSharing}
              className="flex-1"
            >
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </Button>
            
            {showShareOptions && (
              <div className="absolute top-full left-0 mt-2 bg-background border rounded-lg shadow-lg p-2 z-10">
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleShare('linkedin')}
                    className="p-2"
                  >
                    <Linkedin className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleShare('twitter')}
                    className="p-2"
                  >
                    <Twitter className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleShare('facebook')}
                    className="p-2"
                  >
                    <Facebook className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </div>
          
          <Button
            variant="outline"
            onClick={() => window.open(certificate.verificationUrl, '_blank')}
            className="flex-1"
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            Verify
          </Button>
        </div>
      )}

      {/* Additional Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Course Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-muted-foreground">Lessons Completed</div>
              <div className="font-medium">{certificate.metadata.lessonsCompleted}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Completion Rate</div>
              <div className="font-medium">{certificate.metadata.completionRate}%</div>
            </div>
            <div>
              <div className="text-muted-foreground">Total Time Spent</div>
              <div className="font-medium">{formattedData.displayTime}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Average Score</div>
              <div className="font-medium">{certificate.metadata.averageScore}%</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
