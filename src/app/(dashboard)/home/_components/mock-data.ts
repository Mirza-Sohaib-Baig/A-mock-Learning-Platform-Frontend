export const mockEnrolledCourses = [
    {
        id: "1",
        name: "JavaScript Fundamentals",
        description: "Learn the basics of JavaScript programming language",
        instructor: "Sarah Johnson",
        enrolledUsers: 1250,
        pendingComments: 3,
        progress: 75,
        lastAccessed: "2 days ago",
        image: "/images/auth-image.png",
        level: "Intermediate",
        duration: 45,
    },
    {
        id: "2",
        name: "React Development",
        description: "Build modern web applications with React",
        instructor: "Mike Chen",
        enrolledUsers: 890,
        pendingComments: 0,
        progress: 45,
        lastAccessed: "1 week ago",
        image: "/images/auth-image.png",
        level: "Advanced",
        duration: 60,
    },
    {
        id: "3",
        name: "Python for Data Science",
        description: "Master Python for data analysis and visualization",
        instructor: "Emily Rodriguez",
        enrolledUsers: 2100,
        pendingComments: 7,
        progress: 90,
        lastAccessed: "3 days ago",
        image: "/images/auth-image.png",
        level: "Beginner",
        duration: 90,
    },
    {
        id: "4",
        name: "UI/UX Design Principles",
        description: "Learn the fundamentals of user interface and experience design",
        instructor: "David Kim",
        enrolledUsers: 650,
        pendingComments: 2,
        progress: 30,
        lastAccessed: "5 days ago",
        image: "/images/auth-image.png",
        level: "Intermediate",
        duration: 75,
    },
    {
        id: "5",
        name: "Machine Learning Basics",
        description: "Introduction to machine learning algorithms and concepts",
        instructor: "Alex Thompson",
        enrolledUsers: 1800,
        pendingComments: 1,
        progress: 60,
        lastAccessed: "1 day ago",
        image: "/images/auth-image.png",
        level: "Advanced",
        duration: 120,
    },
    {
        id: "6",
        name: "Web Development Bootcamp",
        description: "Complete web development course from HTML to deployment",
        instructor: "Lisa Wang",
        enrolledUsers: 3200,
        pendingComments: 5,
        progress: 85,
        lastAccessed: "4 days ago",
        image: "/images/auth-image.png",
        level: "Beginner",
        duration: 150,
    },
];

export const mockActivityData = [
    { month: "Jan", hours: 80, label: "Jan" },
    { month: "Feb", hours: 120, label: "Feb" },
    { month: "Mar", hours: 100, label: "Mar" },
    { month: "Apr", hours: 140, label: "Apr", timeSpent: "93h 21m" },
    { month: "May", hours: 60, label: "May" },
    { month: "Jun", hours: 90, label: "Jun" },
    { month: "Jul", hours: 110, label: "Jul" },
    { month: "Aug", hours: 70, label: "Aug" },
    { month: "Sep", hours: 100, label: "Sep" },
    { month: "Oct", hours: 50, label: "Oct" },
    { month: "Nov", hours: 130, label: "Nov" },
    { month: "Dec", hours: 95, label: "Dec" },
];

export const mockAssignments = [
    {
        courseName: "JavaScript",
        level: "Intermediate",
        category: "Development",
        completion: "20%",
        status: "ongoing" as const,
    },
    {
        courseName: "Machine Learning",
        level: "Beginner",
        category: "Designer",
        completion: "80%",
        status: "completed" as const,
    },
    {
        courseName: "SQL Database",
        level: "Expert",
        category: "SQA",
        completion: "95%",
        status: "ongoing" as const,
    },
];

export const mockLectures = [
    {
        time: "08:30",
        title: "User Experience Designer",
        type: "Online",
        platform: "Zoom Meeting",
        color: "bg-purple-100",
    },
    {
        time: "09:00",
        title: "User Interface Design",
        type: "Online",
        platform: "Zoom Meeting",
        color: "bg-yellow-100",
    },
    {
        time: "09:00",
        title: "User Interface Design",
        type: "Online",
        platform: "Zoom Meeting",
        color: "bg-yellow-100",
    },
];

export const mockExams = [
    {
        courseName: "User Interface Design",
        time: "09:00 pm - 10:00 pm",
        color: "#3b82f6",
    },
    {
        courseName: "User Interface Design",
        time: "09:00 pm - 10:00 pm",
        color: "#8b5cf6",
    },
    {
        courseName: "User Interface Design",
        time: "09:00 pm - 10:00 pm",
        color: "#16a34a",
    },
];

export const mockCoachingSessions = [
    {
        courseName: "Web Development",
        instructor: "David William",
        time: "09:00 pm - 10:00 pm",
    },
]; 