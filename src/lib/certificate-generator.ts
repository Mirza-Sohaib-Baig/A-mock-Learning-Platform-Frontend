import jsPDF from 'jspdf';

export interface CertificateData {
  studentName: string;
  courseName: string;
  examName: string;
  score: number;
  percentage: number;
  date: string;
  duration: string;
  totalQuestions: number;
  correctAnswers: number;
}

export class CertificateGenerator {
  static async generatePDF(certificateData: CertificateData): Promise<void> {
    try {
      // Create PDF directly without html2canvas
      const pdf = new jsPDF('landscape', 'mm', 'a4');
      
      // Set page dimensions
      const pageWidth = 297; // A4 width in mm
      const pageHeight = 210; // A4 height in mm
      
      // Set background
      pdf.setFillColor(255, 255, 255);
      pdf.rect(0, 0, pageWidth, pageHeight, 'F');
      
      // Main border (double border effect)
      pdf.setDrawColor(59, 130, 246); // Blue border
      pdf.setLineWidth(3);
      pdf.rect(15, 15, pageWidth - 30, pageHeight - 30);
      
      // Inner border
      pdf.setDrawColor(147, 197, 253); // Light blue border
      pdf.setLineWidth(1);
      pdf.rect(20, 20, pageWidth - 40, pageHeight - 40);
      
      // Corner decorations (top-left)
      pdf.setDrawColor(96, 165, 250);
      pdf.setLineWidth(2);
      pdf.line(20, 20, 20, 35);
      pdf.line(20, 20, 35, 20);
      
      // Corner decorations (top-right)
      pdf.line(pageWidth - 20, 20, pageWidth - 20, 35);
      pdf.line(pageWidth - 20, 20, pageWidth - 35, 20);
      
      // Corner decorations (bottom-left)
      pdf.line(20, pageHeight - 20, 20, pageHeight - 35);
      pdf.line(20, pageHeight - 20, 35, pageHeight - 20);
      
      // Corner decorations (bottom-right)
      pdf.line(pageWidth - 20, pageHeight - 20, pageWidth - 20, pageHeight - 35);
      pdf.line(pageWidth - 20, pageHeight - 20, pageWidth - 35, pageHeight - 20);
      
      // Header section with logo placeholder
      const headerY = 45;
      
      // Logo placeholder (circle)
      pdf.setFillColor(59, 130, 246);
      pdf.circle(80, headerY - 5, 8, 'F');
      
      // STELLAR LMS title
      pdf.setFontSize(20);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(31, 41, 55);
      pdf.text('STELLAR LMS', 100, headerY);
      
      // Learning Management System subtitle
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(75, 85, 99);
      pdf.text('Learning Management System', 100, headerY + 8);
      
      // Header line
      pdf.setDrawColor(96, 165, 250);
      pdf.setLineWidth(1);
      pdf.line(70, headerY + 15, 130, headerY + 15);
      
      // Main title
      pdf.setFontSize(18);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(31, 41, 55);
      pdf.text('Certificate of Achievement', pageWidth / 2, headerY + 35, { align: 'center' });
      
      // Subtitle
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(75, 85, 99);
      pdf.text('This is to certify that', pageWidth / 2, headerY + 50, { align: 'center' });
      
      // Student name
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(31, 41, 55);
      pdf.text(certificateData.studentName, pageWidth / 2, headerY + 70, { align: 'center' });
      
      // Completion text
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(75, 85, 99);
      pdf.text('has successfully completed', pageWidth / 2, headerY + 85, { align: 'center' });
      
      // Course name
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(55, 65, 81);
      pdf.text(certificateData.courseName, pageWidth / 2, headerY + 105, { align: 'center' });
      
      // Exam name
      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(75, 85, 99);
      pdf.text(certificateData.examName, pageWidth / 2, headerY + 120, { align: 'center' });
      
      // Achievement badge
      const isExcellent = certificateData.percentage >= 90;
      const badgeText = isExcellent ? 'EXCELLENT PERFORMANCE' : 'SUCCESSFULLY PASSED';
      
      pdf.setFillColor(31, 41, 55);
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'bold');
      
      // Calculate badge position
      const badgeWidth = pdf.getTextWidth(badgeText) + 20;
      const badgeX = (pageWidth - badgeWidth) / 2;
      pdf.roundedRect(badgeX, headerY + 135, badgeWidth, 12, 6, 6, 'F');
      pdf.text(badgeText, pageWidth / 2, headerY + 143, { align: 'center' });
      
      // Footer section with three columns
      const footerY = 170;
      
      // Date column (left)
      pdf.setDrawColor(96, 165, 250);
      pdf.setLineWidth(1);
      const lineWidth = 30;
      const leftLineX = (pageWidth / 4) - (lineWidth / 2);
      pdf.line(leftLineX, footerY, leftLineX + lineWidth, footerY);
      
      pdf.setTextColor(75, 85, 99);
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Date Completed', pageWidth / 4, footerY + 8, { align: 'center' });
      
      const formattedDate = new Date(certificateData.date).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(31, 41, 55);
      pdf.text(formattedDate, pageWidth / 4, footerY + 18, { align: 'center' });
      
      // Score column (center)
      const centerLineX = (pageWidth / 2) - (lineWidth / 2);
      pdf.line(centerLineX, footerY, centerLineX + lineWidth, footerY);
      
      pdf.setTextColor(75, 85, 99);
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Final Score', pageWidth / 2, footerY + 8, { align: 'center' });
      
      pdf.setFontSize(11);
      pdf.setFont('helvetica', 'bold');
      pdf.setTextColor(31, 41, 55);
      pdf.text(`${certificateData.percentage.toFixed(1)}%`, pageWidth / 2, footerY + 18, { align: 'center' });
      
      // Signature column (right)
      const rightLineX = ((pageWidth * 3) / 4) - (lineWidth / 2);
      pdf.line(rightLineX, footerY, rightLineX + lineWidth, footerY);
      
      pdf.setTextColor(75, 85, 99);
      pdf.setFontSize(9);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Owner & CEO', (pageWidth * 3) / 4, footerY + 8, { align: 'center' });
      
      // Signature placeholder (small rectangle)
      pdf.setFillColor(240, 240, 240);
      pdf.rect(rightLineX - 5, footerY + 10, 40, 15, 'F');
      pdf.setDrawColor(200, 200, 200);
      pdf.rect(rightLineX - 5, footerY + 10, 40, 15);
      
      // Certificate ID (top right)
      pdf.setTextColor(107, 114, 128);
      pdf.setFontSize(8);
      pdf.setFont('helvetica', 'normal');
      pdf.text('Certificate ID:', pageWidth - 40, 30);
      pdf.setFont('helvetica', 'mono');
      pdf.text(`STL-${Date.now().toString(36).toUpperCase()}`, pageWidth - 40, 35);
      
      // Generate filename
      const filename = `Certificate_${certificateData.studentName.replace(/\s+/g, '_')}_${certificateData.examName.replace(/\s+/g, '_')}_${new Date().getTime()}.pdf`;
      
      // Download the PDF
      pdf.save(filename);
      
    } catch (error) {
      console.error('Error generating certificate PDF:', error);
      throw new Error('Failed to generate certificate PDF');
    }
  }

  static async generateAndDownload(certificateData: CertificateData): Promise<void> {
    try {
      // Show loading state (you can implement this)
      console.log('Generating certificate...');
      
      // Generate and download PDF
      await this.generatePDF(certificateData);
      
      console.log('Certificate downloaded successfully!');
      
    } catch (error) {
      console.error('Error in certificate generation:', error);
      throw error;
    }
  }
}
