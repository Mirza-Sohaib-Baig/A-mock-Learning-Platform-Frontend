import { httpClient } from "@/config/http-client";
import { CourseFileType } from "@/types/course-file-type";

export interface CourseDetailResponse {
  code: number
  status: string
  message: string
  data: Data
}

export interface Data {
  courseId: string
  title: string
  description: string
  bucketUrl: string
  deliveryMode: string
  githubRepoUrl: string
  dateCreated: string
  updatedAt: string
  imageUrl: string
  duration: number
  level: string
  language: string
  /**
   * @description json object could be any shape
  */
  manifest: Manifest
  instructor: Instructor
}

export interface Manifest {
  title: string
  modules: Module[]
  course_id: string
}

export interface Module {
  slug: string
  order: number
  title: string
  lessons: Lesson[]
}

export interface Lesson {
  slug: string
  files: File[]
  order: number
  title: string
}

export interface File {
  path: string
  type: CourseFileType;
  order: number
  title: string
  meta?: Meta
  assets?: string[]
  scorm?: Scorm
}

export interface Meta {
  thumbnail: string
  transcript: string
  duration_sec: number
  mux_playback_id: string
}

export interface Scorm {
  sco_id: string
  completion_threshold: number
}

export interface Instructor {
  userId: string
  firstName: string
  lastName: string
  imageUrl: string
  username: string
  password: string
  email: string
  phoneNumber: string
  department: string
  joinDate: string
  status: number
  customFields: object
  config: object
  auth0UserId: string
  subscriptionIds: string[]
  stripeSubId: string
  stripeSubExpirationDate: string
  stripeCustomerId: string
  subscriptionProductNames: string[]
  subscriptionLastWebhookTimestamp: string
  dateCreated: string
  lastActive: string
}

export class CourseDetailService {
  static getCourse = async (courseId: string) => {
    const response = await httpClient.get<CourseDetailResponse>(`/learner/courses/${courseId}`);
    return response.data;
  };
}