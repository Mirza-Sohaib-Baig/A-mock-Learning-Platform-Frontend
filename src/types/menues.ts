export type Menu = {
  name: string;
  icon?: React.ReactNode | string;
  path: string;
  children?: Menu[];
};
