"use client";

import { CheckCircle, Trophy } from "lucide-react";
import Image from "next/image";

interface CertificateProps {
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

export function Certificate({
  studentName,
  courseName,
  examName,
  score,
  percentage,
  date,
  duration,
  totalQuestions,
  correctAnswers,
}: CertificateProps) {
  const isExcellent = percentage >= 90;
  const isPerfect = correctAnswers === totalQuestions;

  // Format date and time
  const formattedDate = new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const formattedTime = new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });

  return (
    <div 
      id="certificate"
      style={{
        width: '800px',
        height: '600px',
        backgroundColor: 'white',
        border: '8px double #3b82f6',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: 'Arial, sans-serif'
      }}
    >
      {/* Decorative border elements */}
      <div style={{
        position: 'absolute',
        top: '8px',
        left: '8px',
        right: '8px',
        bottom: '8px',
        border: '4px solid #93c5fd',
        borderRadius: '8px'
      }} />
      
      {/* Corner decorations */}
      <div style={{
        position: 'absolute',
        top: '16px',
        left: '16px',
        width: '64px',
        height: '64px',
        borderLeft: '4px solid #60a5fa',
        borderTop: '4px solid #60a5fa',
        borderTopLeftRadius: '8px'
      }} />
      <div style={{
        position: 'absolute',
        top: '16px',
        right: '16px',
        width: '64px',
        height: '64px',
        borderRight: '4px solid #60a5fa',
        borderTop: '4px solid #60a5fa',
        borderTopRightRadius: '8px'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '16px',
        left: '16px',
        width: '64px',
        height: '64px',
        borderLeft: '4px solid #60a5fa',
        borderBottom: '4px solid #60a5fa',
        borderBottomLeftRadius: '8px'
      }} />
      <div style={{
        position: 'absolute',
        bottom: '16px',
        right: '16px',
        width: '64px',
        height: '64px',
        borderRight: '4px solid #60a5fa',
        borderBottom: '4px solid #60a5fa',
        borderBottomRightRadius: '8px'
      }} />

      {/* LMS Logo and Header */}
      <div style={{ textAlign: 'center', paddingTop: '24px', paddingBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginBottom: '16px' }}>
          {/* LMS Logo */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Image 
              src="/images/icon.png" 
              alt="Stellar LMS" 
              width={48} 
              height={48}
              style={{ objectFit: 'contain' }}
              priority
            />
          </div>
          
          {/* LMS Name */}
          <div>
            <h1 style={{ fontSize: '30px', fontWeight: 'bold', color: '#1f2937', margin: '0 0 4px 0' }}>
              STELLAR LMS
            </h1>
            <p style={{ fontSize: '14px', color: '#4b5563', fontWeight: '500', margin: 0 }}>Learning Management System</p>
          </div>
        </div>
        
        <div style={{ width: '128px', height: '4px', backgroundColor: '#60a5fa', margin: '0 auto 16px auto' }} />
        
        <h2 style={{ fontSize: '36px', fontWeight: 'bold', color: '#1f2937', margin: '0 0 8px 0' }}>
          Certificate of Achievement
        </h2>
        <p style={{ color: '#4b5563', fontSize: '18px', margin: 0 }}>This is to certify that</p>
      </div>

      {/* Student Name */}
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '30px', fontWeight: 'bold', color: '#1f2937', margin: '0 0 8px 0' }}>{studentName}</h3>
        <p style={{ color: '#4b5563', margin: 0 }}>has successfully completed</p>
      </div>

      {/* Course and Exam Details */}
      <div style={{ textAlign: 'center', marginBottom: '24px', paddingLeft: '48px', paddingRight: '48px' }}>
        <h4 style={{ fontSize: '24px', fontWeight: '600', color: '#374151', margin: '0 0 8px 0' }}>{courseName}</h4>
        <p style={{ fontSize: '20px', color: '#4b5563', margin: '0 0 16px 0' }}>{examName}</p>
        
        {/* Achievement Badge */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '12px 24px',
          backgroundColor: '#1f2937',
          color: 'white',
          fontWeight: 'bold',
          borderRadius: '9999px',
          marginBottom: '16px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
        }}>
          {isExcellent ? <Trophy style={{ width: '20px', height: '20px' }} /> : <CheckCircle style={{ width: '20px', height: '20px' }} />}
          {isExcellent ? "EXCELLENT PERFORMANCE" : "SUCCESSFULLY PASSED"}
        </div>
      </div>

      {/* Footer with Date, Score, and Signature */}
      <div style={{ position: 'absolute', bottom: '64px', left: 0, right: 0 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '32px', paddingLeft: '64px', paddingRight: '64px' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '96px', height: '2px', backgroundColor: '#60a5fa', margin: '0 auto 12px auto' }} />
            <p style={{ fontSize: '14px', color: '#4b5563', margin: '0 0 8px 0' }}>Date Completed</p>
            <p style={{ fontSize: '16px', fontWeight: '500', color: '#1f2937', margin: 0 }}>{formattedDate}</p>
          </div>
          
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '96px', height: '2px', backgroundColor: '#60a5fa', margin: '0 auto 12px auto' }} />
            <p style={{ fontSize: '14px', color: '#4b5563', margin: '0 0 8px 0' }}>Final Score</p>
            <p style={{ fontSize: '16px', fontWeight: '500', color: '#1f2937', margin: 0 }}>{percentage.toFixed(1)}%</p>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '96px', height: '2px', backgroundColor: '#60a5fa', margin: '0 auto 12px auto' }} />
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              {/* Signature Image */}
              <div style={{ marginBottom: '8px' }}>
                <Image 
                  src="/images/signature.png" 
                  alt="Laurie Carey Signature" 
                  width={160} 
                  height={80}
                  style={{ objectFit: 'contain' }}
                  priority
                />
              </div>
              {/* Title */}
              <div style={{ fontSize: '12px', color: '#6b7280' }}>Owner & CEO</div>
            </div>
          </div>
        </div>
      </div>

      {/* Certificate ID */}
      <div style={{ position: 'absolute', top: '16px', right: '80px' }}>
        <div style={{ fontSize: '12px', color: '#6b7280' }}>
          <p style={{ margin: '0 0 4px 0' }}>Certificate ID:</p>
          <p style={{ fontFamily: 'monospace', margin: 0 }}>{`STL-${Date.now().toString(36).toUpperCase()}`}</p>
        </div>
      </div>
    </div>
  );
}
