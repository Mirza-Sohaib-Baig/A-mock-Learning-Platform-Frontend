import { Check } from "lucide-react";

export function OverviewTabContent() {
  return (
    <div className="space-y-8 mt-3">
      {/* What You Will Learn Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">
          Software Engineering - What You Will Learn
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border px-4 py-6 rounded-lg">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="size-5">
                <Check className="size-5 text-purple-600" />
              </div>
              <p>
                Set up a modern development environment: Master Git, GitHub, and
                coding best practices.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="size-5">
                <Check className="size-5 text-purple-600" />
              </div>
              <p>
                Develop core JavaScript skills: Build a strong foundation in
                data types, control flow, functions, and more.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="size-5">
                <Check className="size-5 text-purple-600" />
              </div>
              <p>
                Explore advanced JavaScript concepts: Learn higher-order
                functions, promises, and Canvas for game.
              </p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="size-5">
                <Check className="size-5 text-purple-600" />
              </div>
              <p>
                Create React applications: Use state, props, and React Router to
                build fully functional front-end apps.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="size-5">
                <Check className="size-5 text-purple-600" />
              </div>
              <p>
                Build full-stack projects: Connect your front end to a Postgres
                database and deploy on AWS.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="size-5">
                <Check className="size-5 text-purple-600" />
              </div>
              <p>
                Complete real-world capstone projects: Showcase your skills with
                a final, fully deployed application.
              </p>
            </div>
          </div>
        </div>
      </div>
      {/* Course Description Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Course Description</h2>
        <p className="text-muted-foreground leading-relaxed bg-muted rounded-lg p-4">
          This Software Engineering course provides a comprehensive journey from
          fundamental web development to full-stack applications and deployment.
          Across four modules, you will establish a strong foundation in
          Git/GitHub, JavaScript basics, and HTML/CSS before moving on to
          advanced JavaScript, React, and full-stack development with Postgres
          and Express. By the end, you&apos;ll have built and deployed fully
          functional applications, showcasing the skills required for real-world
          software engineering.
        </p>
      </div>
      {/* Key Highlights Section */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Key Highlights</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border px-4 py-6 rounded-lg">
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="size-5">
                <Check className="size-5 text-purple-600" />
              </div>
              <p>
                Understand the Git workflow and collaborate effectively with
                GitHub.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="size-5">
                <Check className="size-5 text-purple-600" />
              </div>
              <p>
                Master the fundamentals of JavaScript, HTML, and CSS, then dive
                into advanced JS concepts.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="size-5">
                <Check className="size-5 text-purple-600" />
              </div>
              <p>
                Learn the React framework to create dynamic, single-page
                applications.
              </p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="size-5">
                <Check className="size-5 text-purple-600" />
              </div>
              <p>
                Explore SQL databases and build APIs with Express for full-stack
                projects.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="size-5">
                <Check className="size-5 text-purple-600" />
              </div>
              <p>
                Deploy your applications to AWS services, understanding cloud
                hosting essentials.
              </p>
            </div>
            <div className="flex items-start gap-3">
              <div className="size-5">
                <Check className="size-5 text-purple-600" />
              </div>
              <p>
                Work on a capstone project that demonstrates your end-to-end
                development capabilities.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
