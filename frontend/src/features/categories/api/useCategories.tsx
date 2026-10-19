import { useQuery } from "@tanstack/react-query";
import { getPopularCategories } from "@/shared/api/categories";

export type CategoryListItem = {
  id: string;
  name: string;
  slug: string;
  image: string;
  position: number;
};

export function usePopularCategories(params?: { limit?: number; offset?: number }) {
  return useQuery<CategoryListItem[]>({
    queryKey: ["popularCategories", params],
    queryFn: () => getPopularCategories(params),
  });
}
