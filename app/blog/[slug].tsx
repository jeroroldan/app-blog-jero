import React from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  SafeAreaView,
  Pressable,
  Dimensions,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { getPostBySlug } from "../../lib/content";
import { MarkdownRenderer } from "../../components/MarkdownRenderer";
import { ChevronLeft, Calendar, User, Clock } from "lucide-react-native";
import { StatusBar } from "expo-status-bar";

const { width } = Dimensions.get("window");

export default function PostDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const post = getPostBySlug(slug);

  if (!post) {
    return (
      <View className="flex-1 items-center justify-center bg-background">
        <Text className="text-foreground">Artículo no encontrado</Text>
      </View>
    );
  }

  // Generate placeholder color
  let hash = 0;
  for (let i = 0; i < post.title.length; i++) {
    hash = post.title.charCodeAt(i) + ((hash << 5) - hash);
  }
  const placeholderColor = `hsl(${Math.abs(hash % 360)}, 70%, 15%)`;

  return (
    <View className="flex-1 bg-background">
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        {/* Header Image */}
        <View className="relative w-full h-[400px]">
          {post.cover ? (
            <Image
              source={{ uri: post.cover }}
              className="w-full h-full"
              resizeMode="cover"
            />
          ) : (
            <View
              style={{ backgroundColor: placeholderColor }}
              className="w-full h-full items-center justify-center"
            >
              <Text className="text-foreground/10 text-9xl font-black uppercase opacity-20">
                {post.title.substring(0, 2)}
              </Text>
            </View>
          )}

          {/* Overlay Gradient Placeholder */}
          <View className="absolute inset-0 bg-black/40" />

          {/* Back Button */}
          <SafeAreaView className="absolute top-4 left-4">
            <Pressable
              onPress={() => router.back()}
              className="bg-black/50 w-10 h-10 rounded-full items-center justify-center border border-white/20"
            >
              <ChevronLeft color="#fff" size={24} />
            </Pressable>
          </SafeAreaView>

          {/* Title Info */}
          <View className="absolute bottom-10 left-6 right-6">
            <View className="flex-row flex-wrap mb-4">
              {post.tags.map((tag) => (
                <View
                  key={tag}
                  className="bg-accent px-3 py-1 rounded-full mr-2 mb-2"
                >
                  <Text className="text-black text-[10px] font-bold uppercase tracking-widest">
                    {tag}
                  </Text>
                </View>
              ))}
            </View>

            <Text className="text-white text-4xl font-black leading-[1.1] mb-4">
              {post.title}
            </Text>

            <View className="flex-row items-center border-t border-white/20 pt-4">
              <View className="flex-row items-center mr-6">
                <User size={16} color="#fff" style={{ opacity: 0.7 }} />
                <Text className="text-white/80 text-xs ml-2 font-semibold">
                  {post.author}
                </Text>
              </View>
              <View className="flex-row items-center">
                <Calendar size={16} color="#fff" style={{ opacity: 0.7 }} />
                <Text className="text-white/80 text-xs ml-2 font-semibold">
                  {post.date}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Content */}
        <View className="px-6 py-10 bg-background rounded-t-[40px] -mt-10 overflow-hidden">
          <View className="w-12 h-1.5 bg-zinc-800 rounded-full self-center mb-8 opacity-50" />
          
          <Text className="text-foreground/60 text-lg italic leading-relaxed mb-10 border-l-4 border-accent pl-4">
            {post.description}
          </Text>

          <MarkdownRenderer content={post.content} />
          
          <View className="h-20" />
        </View>
      </ScrollView>
    </View>
  );
}
