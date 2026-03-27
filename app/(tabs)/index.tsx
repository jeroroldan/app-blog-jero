import React, { useState, useMemo } from "react";
import { View, Text, TextInput, ScrollView, SafeAreaView } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { getAllPosts, Post } from "../../lib/content";
import { BlogCard } from "../../components/BlogCard";
import { Search } from "lucide-react-native";

export default function HomeScreen() {
  const [searchQuery, setSearchQuery] = useState("");
  const allPosts = useMemo(() => getAllPosts(), []);

  const filteredPosts = useMemo(() => {
    if (!searchQuery) return allPosts;
    const query = searchQuery.toLowerCase();
    return allPosts.filter(
      (post) =>
        post.title.toLowerCase().includes(query) ||
        post.tags.some((tag) => tag.toLowerCase().includes(query))
    );
  }, [searchQuery, allPosts]);

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 px-5 pt-8">
        <View className="mb-8">
          <Text className="text-foreground text-5xl font-black mb-2 tracking-tighter">
            Insights<Text className="text-accent">.</Text>
          </Text>
          <Text className="text-foreground/40 text-lg font-medium leading-tight">
            Descubre las últimas tendencias en{"\n"}desarrollo móvil.
          </Text>
        </View>

        <View className="flex-row items-center bg-zinc-900 border border-zinc-800 rounded-2xl px-4 py-3.5 mb-8">
          <Search size={20} color="#f5f0e8" style={{ opacity: 0.4 }} />
          <TextInput
            placeholder="Buscar por título o etiqueta..."
            placeholderTextColor="#f5f0e840"
            className="flex-1 ml-3 text-foreground text-base"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        <FlashList
          data={filteredPosts}
          renderItem={({ item }) => <BlogCard post={item} />}
          estimatedItemSize={280}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="py-20 items-center justify-center">
              <Text className="text-foreground/40 text-center text-lg italic">
                No se encontraron artículos que coincidan con tu búsqueda.
              </Text>
            </View>
          }
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      </View>
    </SafeAreaView>
  );
}
