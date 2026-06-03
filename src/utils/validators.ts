import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().trim().min(3, "3 caractères minimum"),
  password: z.string().min(4, "4 caractères minimum"),
});

export const registerSchema = z
  .object({
    username: z.string().trim().min(3, "3 caractères minimum"),
    password: z.string().min(4, "4 caractères minimum"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  });

export const productSchema = z.object({
  libelle: z.string().trim().min(2, "Libellé requis"),
  prixAchat: z.number().min(0),
  prixVente: z.number().min(0),
  quantite: z.number().int().min(0),
  stockMin: z.number().int().min(0),
  imagePath: z.string().nullable().optional(),
  categoryId: z.number().int().nullable().optional(),
  typeId: z.number().int().nullable().optional(),
  actif: z.boolean(),
});

export type ProductFormValues = z.infer<typeof productSchema>;
