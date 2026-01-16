
export enum AppType {
  MOBILE = 'MOBILE',
  PC = 'PC'
}

export interface GeneratedApp {
  id: string;
  code: string;
  name: string;
  type: AppType;
  description: string;
  timestamp: number;
}
