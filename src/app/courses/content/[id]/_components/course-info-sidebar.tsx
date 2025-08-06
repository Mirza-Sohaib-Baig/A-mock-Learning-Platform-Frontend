import { Card } from "@/components/ui/card";
import { ChevronRight } from "lucide-react";
import Image from "next/image";

export function CourseInfoSidebar() {
  const learningGoals = [
    {
      title: "Casual",
      description: "3h",
      selected: true,
      icon: "casual",
    },
    {
      title: "Regular",
      description: "7h",
      selected: false,
      icon: "regular",
    },
    {
      title: "Intense",
      description: "10h",
      selected: false,
      icon: "intense",
    },
  ];

  const relatedResources = [
    {
      title: "Computer Vision Tutorial..",
      description:
        "This GeeksforGeeks tutorial introduces the basics of computer.",
      image:
        "https://api.builder.io/api/v1/image/assets/TEMP/9a33fb06e64bd89c9d1c728594eb486b80a0bc27?width=193",
    },
    {
      title: "Networking Tips to Expand..",
      description:
        "Nine practical tips to create a network that supports your career.",
      image:
        "https://api.builder.io/api/v1/image/assets/TEMP/2eadcb498fa3d5f2a8c5437411c9e050ed4fb903?width=193",
    },
    {
      title: "HTML Responsive Web Design",
      description:
        "An introductory tutorial on creating web pages that look good.",
      image:
        "https://api.builder.io/api/v1/image/assets/TEMP/f1ee739298e0f5085b1d553f4e53e75b27aa7b97?width=173",
    },
    {
      title: "Goal Setting Templates..",
      description:
        "Templates and worksheets to facilitate structured goal-setting.",
      image:
        "https://api.builder.io/api/v1/image/assets/TEMP/9570eeef073bcc314427cb130a9a98bee039b2ae?width=193",
    },
  ];

  return (
    <aside className="w-[386px] h-full bg-white border-l border-[#E4E4E4] p-6">
      {/* Learning Goals Section */}
      <div className="mb-8">
        <h3 className="text-sm font-semibold text-black mb-2">
          Set a weekly learning goal
        </h3>
        <p className="text-xs font-medium text-[#666666] mb-6 leading-normal">
          Setting a goal gives you direction and helps you stay on track — and
          you can update it anytime.
        </p>

        {/* Goal Options */}
        <div className="flex gap-3 mb-6">
          {learningGoals.map((goal, index) => (
            <div
              key={index}
              className={`w-[103px] h-[83px] rounded-[12px] border border-[#E4E4E4] flex flex-col items-center justify-center text-center ${
                goal.selected
                  ? "bg-gradient-to-r from-[#155BE9] to-[#BD23EF] text-white"
                  : "bg-white text-[#333333]"
              }`}
            >
              <div className="mb-1">
                {goal.icon === "casual" && (
                  <svg
                    width="16"
                    height="21"
                    viewBox="0 0 16 21"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M0 2.84133V18.1599C0 19.6707 1.21637 20.9 2.71081 20.9H15.2727C15.6746 20.9 16 20.5676 16 20.1571V0.842863C16 0.432426 15.6746 0.100006 15.2727 0.100006H2.71081C1.21626 0.100006 0 1.32968 0 2.84133ZM14.5455 19.4145H2.71081C2.01807 19.4145 1.45445 18.8518 1.45445 18.1591C1.45445 17.4673 2.01809 16.9037 2.71081 16.9037H13.0909C13.4927 16.9037 13.8182 16.5713 13.8182 16.1608C13.8182 15.7504 13.4927 15.418 13.0909 15.418H2.71081C2.25536 15.418 1.83173 15.5433 1.45445 15.7448V2.84147C1.45445 2.14875 2.01809 1.58605 2.71081 1.58605H14.5455V19.4145Z"
                      fill={goal.selected ? "white" : "black"}
                    />
                  </svg>
                )}
                {goal.icon === "regular" && (
                  <svg
                    width="21"
                    height="21"
                    viewBox="0 0 21 21"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M10.5 0C4.71774 0 0 4.71774 0 10.5C0 16.2823 4.71774 21 10.5 21C16.2823 21 21 16.2823 21 10.5C21 4.71774 16.2823 0 10.5 0ZM10.5 19.4758C5.54032 19.4758 1.52419 15.4355 1.52419 10.5C1.52419 5.54032 5.56452 1.52419 10.5 1.52419C15.4597 1.52419 19.4758 5.56452 19.4758 10.5C19.4758 15.4597 15.4597 19.4758 10.5 19.4758Z"
                      fill={goal.selected ? "white" : "black"}
                    />
                    <path
                      d="M10.4996 4.13708C6.99156 4.13708 4.13672 6.99192 4.13672 10.5C4.13672 14.0081 6.99156 16.8629 10.4996 16.8629C14.0077 16.8629 16.8625 14.0081 16.8625 10.5C16.8625 6.99192 14.0077 4.13708 10.4996 4.13708ZM10.4996 15.3629C7.81414 15.3629 5.63672 13.1855 5.63672 10.5C5.63672 7.8145 7.81414 5.63709 10.4996 5.63709C13.1851 5.63709 15.3625 7.8145 15.3625 10.5C15.3625 13.1855 13.1851 15.3629 10.4996 15.3629Z"
                      fill={goal.selected ? "white" : "black"}
                    />
                    <path
                      d="M10.5002 8.27423C9.26635 8.27423 8.27441 9.26617 8.27441 10.5C8.27441 11.7339 9.26635 12.7258 10.5002 12.7258C11.7341 12.7258 12.726 11.7339 12.726 10.5C12.726 9.26617 11.7341 8.27423 10.5002 8.27423Z"
                      fill={goal.selected ? "white" : "black"}
                    />
                  </svg>
                )}
                {goal.icon === "intense" && (
                  <svg
                    width="17"
                    height="22"
                    viewBox="0 0 17 22"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M9.12423 21.6839C-2.50025 21.9989 -0.44219 11.5974 1.5315 7.31953C1.64292 7.08411 1.87981 6.92393 2.15134 6.90091C2.42287 6.87702 2.68599 6.99384 2.84141 7.20536C3.2843 7.87176 3.90975 8.41426 4.6504 8.77447C5.24121 2.62995 11.5437 0.74044 11.6101 0.721862H11.6092C11.8751 0.644868 12.1644 0.713897 12.3601 0.899748C12.5558 1.08648 12.626 1.35994 12.5427 1.6104C12.0445 3.11047 11.2281 6.86726 14.3872 9.33381C19.8366 13.8854 16.1233 21.7466 9.12423 21.6839ZM8.04371 20.244C11.2845 20.7555 13.7318 17.4455 11.1167 15.1375V15.1366C9.85263 14.118 9.20374 12.5738 9.38539 11.0126C8.14945 11.7878 7.4163 13.1047 7.44156 14.5066C7.29737 15.5049 6.28333 15.3579 5.19064 14.6296C4.40507 17.0633 4.49043 20.1547 8.04371 20.244ZM2.46973 9.00366C1.60362 11.332 0.338656 16.8413 3.63359 19.0174C2.63546 16.5057 4.13359 13.1676 4.20382 13.0117C4.31524 12.7763 4.55212 12.6161 4.82366 12.5922C5.09519 12.5683 5.35924 12.686 5.51279 12.8984C5.65886 13.1082 5.83677 13.2967 6.03994 13.4578C6.25717 12.4418 6.75624 11.4984 7.48562 10.725C8.21503 9.95151 9.14947 9.37451 10.1916 9.05413C10.4575 8.97714 10.7468 9.04617 10.9425 9.23202C11.1382 9.41875 11.2084 9.69221 11.1251 9.94267C10.8592 10.7471 10.4182 12.7561 12.0839 14.0561C12.8039 14.6207 13.3189 15.3854 13.5558 16.2411C13.7936 17.0969 13.7412 18.0014 13.4069 18.828C14.7337 17.789 15.5024 16.2457 15.5024 14.6172C15.5024 12.9879 14.7347 11.4444 13.4079 10.4054C11.0989 8.60357 10.1429 5.75483 10.7412 2.61222C9.33858 3.26181 8.15796 4.27336 7.33771 5.52917C6.51654 6.78588 6.08866 8.23634 6.10364 9.7135C6.01843 10.9091 4.15696 10.4993 2.46973 9.00366Z"
                      fill={goal.selected ? "white" : "black"}
                    />
                  </svg>
                )}
              </div>
              <div className="text-xs font-medium mb-1">{goal.title}</div>
              <div
                className={`text-[10px] font-medium ${
                  goal.selected ? "text-white" : "text-[#A1A1A1]"
                }`}
              >
                {goal.description}
              </div>
            </div>
          ))}
        </div>

        {/* Progress Section */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-medium text-[#333333]">Progress</span>
            <span className="text-xs font-medium text-black">30%</span>
          </div>
          <div className="w-full h-[6px] bg-[#F1F5F9] rounded-[5px] mb-2">
            <div className="w-[85px] h-[6px] bg-[#232731] rounded-[5px]"></div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs font-medium text-[#A1A1A1]">1/3h</span>
            <span className="text-xs font-medium text-[#A1A1A1]">1w</span>
          </div>
        </div>

        {/* Current Goal Display */}
        <div className="bg-[#F4F6F8] rounded-[10px] p-4 text-center">
          <div className="text-[10px] font-medium text-[#A1A1A1] mb-1">
            Current Goal
          </div>
          <div className="text-xs font-medium text-[#333333] mb-1">
            Casual Learner
          </div>
          <div className="text-[10px] font-medium text-[#A1A1A1]">
            3h / Week
          </div>
        </div>
      </div>

      {/* Related Resources Section */}
      <div>
        <h3 className="text-sm font-semibold text-black mb-4">
          Related Resources
        </h3>

        <div className="space-y-3">
          {relatedResources.map((resource, index) => (
            <Card
              key={index}
              className="p-3 border border-[#E4E4E4] rounded-[12px] cursor-pointer hover:shadow-sm transition-shadow"
            >
              <div className="flex gap-3">
                <div className="w-[81px] h-[52px] bg-[#D9D9D9] rounded-[5px] overflow-hidden flex-shrink-0">
                  <Image
                    src={resource.image}
                    alt={resource.title}
                    width={96}
                    height={68}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-semibold text-black mb-1 leading-normal">
                    {resource.title}
                  </h4>
                  <p className="text-[10px] font-normal text-[#666666] leading-[12px]">
                    {resource.description}
                  </p>
                </div>
                <ChevronRight className="w-[6px] h-3 text-[#333333] flex-shrink-0 mt-4" />
              </div>
            </Card>
          ))}
        </div>
      </div>
    </aside>
  );
}
