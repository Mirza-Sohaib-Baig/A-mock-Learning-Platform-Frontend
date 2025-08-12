import { ExamCard } from "./exam-card";
import { TabContentWrapper } from "./tab-content-wrapper";

export function UpcomingExams() {
  return (
    <TabContentWrapper tabName="Upcoming">
      <ExamCard
        courseTitle="Database design principles"
        examTitle="Entity relationship diagram"
        date="May 15, 2024"
        time="10:10 AM"
        questions={50}
        instructions={[
          "Valid photo ID",
          "Webcam",
          "1 Monitor (Disconnect additional)",
        ]}
      />
      <ExamCard
        courseTitle="Database design principles"
        examTitle="Entity relationship diagram"
        date="May 15, 2024"
        time="10:10 AM"
        questions={50}
        instructions={[
          "Valid photo ID",
          "Webcam",
          "1 Monitor (Disconnect additional)",
        ]}
      />
    </TabContentWrapper>
  );
}
