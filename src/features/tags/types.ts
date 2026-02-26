export interface TagCategoryProps {
  id: number | null;
  name: string;
  description: string | null;
}

// export type TagProps = Partial<
//   Omit<InferSelectModel<typeof tags>, 'createdAt' | 'updatedAt' | 'deletedAt'>
// >;

export interface TagProps {
  id: number | null;
  label: string;
  description: string | null;
  filterRank: number;
  // sortOrder: number;
  isActive: boolean;
}
