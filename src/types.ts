export type TaskStatus = "Belum Selesai" | "Selesai";

export interface Task {
  id: number; 
  title: string; 
  course: string; 
  deadline: string; 
  status: TaskStatus; 
}

export type TaskFilter = "Semua" | TaskStatus;