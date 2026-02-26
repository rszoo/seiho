import type { TagProps } from '../tags';

export interface ProductProps {
  id: number | null;
  code: string;
  name: string;
  description: string | null;
  // effectiveFrom: string | null;
  // effectiveTo: string | null;
  isActive: boolean;
  tags: Tagging[];
}

export type Tagging = Pick<TagProps, 'label'> & {
  id: number;
};
