export type Menu = {
  name: string;
  icon?: React.ReactNode;
  path: string;
  children?: Menu[];
};
