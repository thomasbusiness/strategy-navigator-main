import { z } from "zod";

export const objectiveSchema = z.object({
  focusAreaId: z.string().min(1, "Focus area is required"),
  verb: z.string().trim().min(1, "Action verb is required").max(50, "Verb must be less than 50 characters"),
  details: z.string().trim().min(1, "Details are required").max(200, "Details must be less than 200 characters"),
  startDate: z.date({ required_error: "Start date is required" }),
  deadline: z.date({ required_error: "Deadline is required" }),
  status: z.enum(["draft", "active", "completed"], { required_error: "Status is required" }),
}).refine((data) => data.deadline >= data.startDate, {
  message: "Deadline must be after start date",
  path: ["deadline"],
});

export const projectSchema = z.object({
  objectiveId: z.string().min(1, "Objective is required"),
  title: z.string().trim().min(1, "Title is required").max(100, "Title must be less than 100 characters"),
  ownerId: z.string().min(1, "Owner is required"),
  startDate: z.date({ required_error: "Start date is required" }),
  deadline: z.date({ required_error: "Deadline is required" }),
  progressPercentage: z.number().min(0, "Progress cannot be negative").max(100, "Progress cannot exceed 100%"),
}).refine((data) => data.deadline >= data.startDate, {
  message: "Deadline must be after start date",
  path: ["deadline"],
});

export const teamMemberSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(100, "Name must be less than 100 characters"),
  email: z.string().trim().email("Invalid email").max(255).optional().or(z.literal("")),
  role: z.string().trim().max(100, "Role must be less than 100 characters").optional(),
});

export const focusAreaSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(50, "Name must be less than 50 characters"),
  description: z.string().trim().min(1, "Description is required").max(150, "Description must be less than 150 characters"),
  colorCode: z.string().min(1, "Color is required"),
});

export const kpiSchema = z.object({
  objectiveId: z.string().min(1, "Objective is required"),
  title: z.string().trim().min(1, "Title is required").max(100, "Title must be less than 100 characters"),
  metricName: z.string().trim().min(1, "Metric name is required").max(50, "Metric name must be less than 50 characters"),
  unit: z.string().trim().min(1, "Unit is required").max(20, "Unit must be less than 20 characters"),
  targetValue: z.number().min(0, "Target must be positive"),
  currentValue: z.number().min(0, "Current value must be positive"),
  deadline: z.date({ required_error: "Deadline is required" }),
});

export type ObjectiveFormData = z.infer<typeof objectiveSchema>;
export type ProjectFormData = z.infer<typeof projectSchema>;
export type FocusAreaFormData = z.infer<typeof focusAreaSchema>;
export type KPIFormData = z.infer<typeof kpiSchema>;
export type TeamMemberFormData = z.infer<typeof teamMemberSchema>;
