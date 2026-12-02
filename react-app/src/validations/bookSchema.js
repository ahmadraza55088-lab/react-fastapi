import { z } from "zod";

export const bookSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Book name is required")
    .min(3, "Book name must be at least 3 characters")
    .max(50, "Book name cannot exceed 50 characters"),

  description: z
    .string()
    .trim()
    .min(1, "Description is required")
    .min(5, "Description must be at least 5 characters")
    .max(500, "Description cannot exceed 500 characters"),

  author: z
    .string()
    .trim()
    .min(1, "Author name is required")
    .min(3, "Author name must be at least 3 characters"),

  price: z
    .string()
    .min(1, "Price is required")
    .refine((value) => {
      const price = Number(value);
      return Number.isFinite(price) && price > 0;
    }, "Price must be greater than 0"),

  type: z.string().min(1, "Please select book type"),
});
