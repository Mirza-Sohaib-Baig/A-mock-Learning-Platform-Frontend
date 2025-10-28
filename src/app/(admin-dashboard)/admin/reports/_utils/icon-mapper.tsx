import {
  BarChart3,
  Bell,
  CheckCircle,
  DollarSign,
  Star,
  Target,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";

export const getWidgetIcon = (iconType: string) => {
  switch (iconType) {
    case "users":
      return <Users className="h-6 w-6" />;
    case "dollar-sign":
      return <DollarSign className="h-6 w-6" />;
    case "trending-up":
      return <TrendingUp className="h-6 w-6" />;
    case "user-check":
      return <UserCheck className="h-6 w-6" />;
    case "bar-chart":
      return <BarChart3 className="h-6 w-6" />;
    case "check-circle":
      return <CheckCircle className="h-6 w-6" />;
    case "star":
      return <Star className="h-6 w-6" />;
    case "bell":
      return <Bell className="h-6 w-6" />;
    case "target":
      return <Target className="h-6 w-6" />;
    default:
      return <BarChart3 className="h-6 w-6" />;
  }
};
