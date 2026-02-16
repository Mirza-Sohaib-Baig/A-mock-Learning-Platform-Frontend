/**
 * Types for instructor learners API
 * GET /instructor/learners
 * @see Mylearner-instructor.md
 */

export interface InstructorLearner {
  userId: string;
  name: string;
  email: string;
  /** Array of enrolled course names from API */
  enrolledCourses: string[];
  lastActive: string | null;
  status: string;
}

export interface InstructorLearnersResponse {
  items: InstructorLearner[];
  total: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}
