export interface Widget {
  id: string;
  title: string;
  value: string;
  iconType: string;
  backgroundColor: string;
  iconBackgroundColor: string;
  isActive: boolean;
  category: 'active' | 'available';
}

export const allWidgets: Widget[] = [
  // Active widgets (currently displayed)
  {
    id: "total-users",
    title: "Total Users",
    value: "2,847",
    iconType: "users",
    backgroundColor: "#E9EFF3",
    iconBackgroundColor: "#1A59C5",
    isActive: true,
    category: 'active'
  },
  {
    id: "total-revenue",
    title: "Total Revenue",
    value: "$75,400",
    iconType: "dollar-sign",
    backgroundColor: "#E3F8F5",
    iconBackgroundColor: "#16B4A2",
    isActive: true,
    category: 'active'
  },
  {
    id: "sales-courses",
    title: "Sales (Courses)",
    value: "2,020",
    iconType: "trending-up",
    backgroundColor: "#FFF6E7",
    iconBackgroundColor: "#FC9F09",
    isActive: true,
    category: 'active'
  },
  {
    id: "average-revenue-per-user",
    title: "Average Revenue Per User",
    value: "$42.75",
    iconType: "user-check",
    backgroundColor: "#F3E8FF",
    iconBackgroundColor: "#8B5CF6",
    isActive: true,
    category: 'active'
  },

  // Available widgets (can be added)
  {
    id: "revenue-by-membership",
    title: "Revenue by Membership",
    value: "$12,400",
    iconType: "bar-chart",
    backgroundColor: "#E3F8F5",
    iconBackgroundColor: "#16B4A2",
    isActive: false,
    category: 'available'
  },
  {
    id: "latest-churn-rate",
    title: "Latest Churn Rate",
    value: "7.2%",
    iconType: "bar-chart",
    backgroundColor: "#E9EFF3",
    iconBackgroundColor: "#1A59C5",
    isActive: false,
    category: 'available'
  },
  {
    id: "total-subscriptions",
    title: "Total Subscriptions",
    value: "1,280",
    iconType: "check-circle",
    backgroundColor: "#FDF2F8",
    iconBackgroundColor: "#EC4899",
    isActive: false,
    category: 'available'
  },
  {
    id: "top-completion-category",
    title: "Top Completion Category",
    value: "Web Dev - 81%",
    iconType: "target",
    backgroundColor: "#FFFBEB",
    iconBackgroundColor: "#F59E0B",
    isActive: false,
    category: 'available'
  },
  {
    id: "highest-cltv-tier",
    title: "Highest CLTV Tier",
    value: "Premium - $420",
    iconType: "star",
    backgroundColor: "#F0FDFA",
    iconBackgroundColor: "#14B8A6",
    isActive: false,
    category: 'available'
  },
  {
    id: "active-subscriptions",
    title: "Active Subscriptions",
    value: "1,100 Users",
    iconType: "bell",
    backgroundColor: "#F3E8FF",
    iconBackgroundColor: "#8B5CF6",
    isActive: false,
    category: 'available'
  }
];
