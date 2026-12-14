import type { Metadata } from "next";
import { Categories } from "@/features/categories/components/Categories/Categories";

export const metadata: Metadata = {
  title: "Categories",
};

export default function CategoriesPage() {
  return <Categories />;
}
