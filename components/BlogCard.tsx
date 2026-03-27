import React from "react";
import { View, Text, Image, Pressable } from "react-native";
import { Link } from "expo-router";
import { Post } from "../lib/content";
import { Calendar, User, Tag } from "lucide-react-native";

interface BlogCardProps {
  post: Post;
}

// Generate a consistent HSL color based on string
const getPlaceholderColor = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h = Math.abs(hash % 360);
  return `hsl(${h}, 70%, 20%)`;
};

export function BlogCard({ post }: BlogCardProps) {
  const placeholderColor = getPlaceholderColor(post.title);

  return (
    <Link href={`/blog/${post.slug}`} asChild>
      <Pressable className="mb-6 bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden active:scale-[0.98] transition-all">
        {post.cover ? (
          <Image
            source={{ uri: post.cover }}
            className="w-full h-48 bg-zinc-800"
            resizeMode="cover"
          />
        ) : (
          <View
            style={{ backgroundColor: placeholderColor }}
            className="w-full h-48 items-center justify-center"
          >
            <Text className="text-foreground/20 text-6xl font-black uppercase text-center opacity-30">
              {post.title.substring(0, 2)}
            </Text>
          </View>
        )}

        <View className="p-5">
          <View className="flex-row items-center mb-2">
            {post.tags.slice(0, 2).map((tag) => (
              <View
                key={tag}
                className="bg-accent/10 border border-accent/20 px-2.5 py-1 rounded-full mr-2"
              >
                <Text className="text-accent text-[10px] font-bold uppercase tracking-widest">
                  {tag}
                </Text>
              </View>
            ))}
          </View>

          <Text className="text-foreground text-2xl font-bold leading-tight mb-2">
            {post.title}
          </Text>

          <Text className="text-foreground/60 text-sm leading-snug mb-4" numberOfLines={2}>
            {post.description}
          </Text>

          <View className="flex-row items-center justify-between border-t border-zinc-800 pt-4">
            <View className="flex-row items-center">
              <User size={14} color="#f5f0e8" style={{ opacity: 0.5 }} />
              <Text className="text-foreground/50 text-xs ml-1.5 font-medium">
                {post.author}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Calendar size={14} color="#f5f0e8" style={{ opacity: 0.5 }} />
              <Text className="text-foreground/50 text-xs ml-1.5 font-medium">
                {post.date}
              </Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Link>
  );
}
