
// MUX Transcript API Types
export interface MuxTranscriptResponse {
  data: MuxTranscript[];
}

export interface MuxTranscript {
  id: string;
  language: string;
  name: string;
  status: 'preparing' | 'ready' | 'errored';
  text: string;
  words: MuxTranscriptWord[];
  created_at: string;
  updated_at: string;
}

export interface MuxTranscriptWord {
  text: string;
  start: number;
  end: number;
  confidence: number;
}

// MUX Transcript API Service
export class MuxTranscriptService {
  private baseUrl = 'https://api.mux.com';
  private accessTokenId = process.env.NEXT_PUBLIC_MUX_ACCESS_TOKEN_ID;
  private accessTokenSecret = process.env.NEXT_PUBLIC_MUX_ACCESS_TOKEN_SECRET;

  // Get transcript for a video asset
  async getTranscript(assetId: string): Promise<MuxTranscript[]> {
    try {
      // Note: This would typically be done on the backend due to CORS and security
      // For now, we'll return a mock response
      console.log('MUX Transcript API - Getting transcript for asset:', assetId);
      
      // Mock response - in real implementation, this would be an API call
      return [
        {
          id: 'transcript-1',
          language: 'en',
          name: 'English Transcript',
          status: 'ready',
          text: 'This is a sample transcript extracted from the video. In a real implementation, this would be the actual transcript from MUX API.',
          words: [
            {
              text: 'This',
              start: 0,
              end: 0.5,
              confidence: 0.95
            },
            {
              text: 'is',
              start: 0.5,
              end: 1.0,
              confidence: 0.92
            },
            {
              text: 'a',
              start: 1.0,
              end: 1.2,
              confidence: 0.98
            },
            {
              text: 'sample',
              start: 1.2,
              end: 1.8,
              confidence: 0.89
            },
            {
              text: 'transcript',
              start: 1.8,
              end: 2.5,
              confidence: 0.87
            }
          ],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ];
    } catch (error) {
      console.error('Error fetching MUX transcript:', error);
      throw error;
    }
  }

  // Get transcript by playback ID (more common use case)
  async getTranscriptByPlaybackId(playbackId: string): Promise<MuxTranscript[]> {
    try {
      console.log('MUX Transcript API - Getting transcript for playback ID:', playbackId);
      
      // In a real implementation, you would:
      // 1. First get the asset ID from playback ID
      // 2. Then get the transcript for that asset
      
      // For now, return mock data
      return [
        {
          id: 'transcript-1',
          language: 'en',
          name: 'English Transcript',
          status: 'ready',
          text: `Hello everyone, welcome to this lecture. Today we will be discussing the fundamentals of programming. This is a comprehensive overview that will cover all the essential concepts you need to know.

Let's start with the basics. Programming is the process of creating instructions for computers to follow. These instructions are written in programming languages, which are designed to be both human-readable and machine-executable.

In this course, we'll explore various programming paradigms, from procedural programming to object-oriented programming. We'll also cover important concepts like variables, functions, loops, and data structures.

By the end of this lecture, you should have a solid understanding of what programming is and how it works. You'll also be ready to start writing your first programs in the next session.

Thank you for joining us today. If you have any questions, please don't hesitate to ask.`,
          words: [
            {
              text: 'Hello',
              start: 0,
              end: 0.8,
              confidence: 0.95
            },
            {
              text: 'everyone',
              start: 0.8,
              end: 1.5,
              confidence: 0.92
            },
            {
              text: 'welcome',
              start: 1.5,
              end: 2.2,
              confidence: 0.89
            },
            {
              text: 'to',
              start: 2.2,
              end: 2.4,
              confidence: 0.98
            },
            {
              text: 'this',
              start: 2.4,
              end: 2.8,
              confidence: 0.96
            },
            {
              text: 'lecture',
              start: 2.8,
              end: 3.5,
              confidence: 0.87
            }
          ],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ];
    } catch (error) {
      console.error('Error fetching MUX transcript by playback ID:', error);
      throw error;
    }
  }

  // Request transcript generation for a video
  async requestTranscript(assetId: string, language: string = 'en'): Promise<void> {
    try {
      console.log('MUX Transcript API - Requesting transcript generation for asset:', assetId);
      
      // In a real implementation, this would make an API call to MUX
      // to request transcript generation for the video
      
      // Mock implementation
      console.log('Transcript generation requested for asset:', assetId, 'in language:', language);
    } catch (error) {
      console.error('Error requesting MUX transcript:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const muxTranscriptService = new MuxTranscriptService(); 