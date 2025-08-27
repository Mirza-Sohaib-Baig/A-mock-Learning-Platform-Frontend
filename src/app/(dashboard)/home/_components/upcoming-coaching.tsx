interface CoachingSession {
  courseName: string;
  instructor: string;
  time: string;
}

interface UpcomingCoachingProps {
  sessions: CoachingSession[];
}

export function UpcomingCoaching({ sessions }: UpcomingCoachingProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-3 lg:p-4">
      <div className="font-semibold text-sm lg:text-base mb-2 lg:mb-3">
        Upcoming Coaching Session
      </div>
      <div className="space-y-2 lg:space-y-3">
        {sessions.map((session, index) => (
          <div key={index} className="flex items-center gap-2 lg:gap-3">
            <div className="w-1 h-6 lg:h-8 bg-blue-500 rounded-full"></div>
            <div>
              <div className="font-semibold text-xs lg:text-sm">
                {session.courseName} - {session.instructor}
              </div>
              <div className="text-xs text-gray-500">{session.time}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
