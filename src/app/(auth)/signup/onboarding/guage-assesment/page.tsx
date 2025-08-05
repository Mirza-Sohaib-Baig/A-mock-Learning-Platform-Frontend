'use client';

import { HeartHandshake, SkipForward } from "lucide-react";
import { LinkCard } from "../../_components/link-card";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { OnboardingQuiz } from "../../_components/onboarding-quiz";
import { cn } from "@/lib/utils";

export default function GuageAssesmentPage() {
  const [showQuiz, setShowQuiz] = useState(false);

  return (
    <div className={cn("h-full flex flex-col", {'justify-center': !showQuiz})}>
      {!showQuiz ? (
        <div className="space-y-5">
          <LinkCard
            onClick={() => setShowQuiz(true)}
            title="Gauge Your Skills"
            description="Take a short assessment to identify your strengths and receive tailored course recommendations based on your results."
            linkText="Start now"
            time="Take 2-3 minutes"
            icon={
              <div className="bg-linear-to-t from-indigo-400 to-primary rounded-full p-2">
                <HeartHandshake className="size-4 text-white" />
              </div>
            }
          />
          <Link href='/home'>
            <Button variant='ghost' size='sm'>
              <SkipForward />
              <span>Skip for now</span>
            </Button>
          </Link>
        </div>
      ): (
        <OnboardingQuiz questions={[
          {
            id: '1',
            question: 'What is your name?',
            options: ['John', 'Jane', 'Jim', 'Jill'],
            label: 'What is your name?'
          }
        ]} onAnswersChange={() => {}} />
      )}
    </div>
  );
}
