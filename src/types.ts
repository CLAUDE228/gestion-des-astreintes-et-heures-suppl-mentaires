export interface Astreinte {
  id: string;
  employee: string;
  startDate: string;
  endDate: string;
  status: "active" | "incoming" | "completed";
  notes?: string;
}

export interface Overtime {
  id: string;
  employee: string;
  date: string;
  hours: number;
  type: "day" | "night" | "weekend" | "holiday";
  reason: string;
  status: "pending" | "approved" | "rejected";
  validationDate?: string;
  managerComment?: string;
}

export interface SlideshowImage {
  id: string;
  url: string;
  title: string;
}

export interface AppState {
  astreintes: Astreinte[];
  overtime: Overtime[];
  slideshowImages: SlideshowImage[];
}
