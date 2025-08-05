export type Category = {
  id: string;
  name: string;
  slug: string;
  description?: string;
};

export type Lesson = {
  id: string;
  title: string;
  slug: string;
  category_id: string;
  content: string;
  order?: number;
  group?: string;
};
