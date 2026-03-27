import matter from "gray-matter";

export type Post = {
  slug: string;
  title: string;
  date: string;
  author: string;
  description: string;
  tags: string[];
  cover?: string;
  content: string;
};

// We use require.context or a barrel file because RN doesn't have native fs access in Expo Go
// This is the "barrel" approach as recommended for compatibility
export const postsData = [
  {
    slug: "mi-primer-post",
    content: require("../content/mi-primer-post.md"),
  },
  {
    slug: "react-native-tips",
    content: require("../content/react-native-tips.md"),
  },
];

export function getAllPosts(): Post[] {
  return postsData
    .map((item) => {
      const { data, content } = matter(item.content);
      return {
        slug: item.slug,
        ...(data as Omit<Post, "slug" | "content">),
        content,
      };
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getPostBySlug(slug: string): Post | undefined {
  const item = postsData.find((p) => p.slug === slug);
  if (!item) return undefined;

  const { data, content } = matter(item.content);
  return {
    slug: item.slug,
    ...(data as Omit<Post, "slug" | "content">),
    content,
  };
}
