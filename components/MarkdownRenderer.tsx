import React from "react";
import Markdown from "react-native-markdown-display";
import { StyleSheet, Dimensions } from "react-native";

const { width } = Dimensions.get("window");

interface MarkdownRendererProps {
  content: string;
}

export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  return (
    <Markdown style={markdownStyles}>
      {content}
    </Markdown>
  );
}

const markdownStyles = StyleSheet.create({
  body: {
    color: "#f5f0e8",
    fontSize: 16,
    lineHeight: 24,
    fontFamily: "System",
  },
  heading1: {
    color: "#f59e0b",
    fontSize: 32,
    fontWeight: "800",
    marginTop: 24,
    marginBottom: 16,
    lineHeight: 40,
  },
  heading2: {
    color: "#f59e0b",
    fontSize: 24,
    fontWeight: "700",
    marginTop: 20,
    marginBottom: 12,
  },
  heading3: {
    color: "#f59e0b",
    fontSize: 20,
    fontWeight: "600",
    marginTop: 16,
    marginBottom: 8,
  },
  paragraph: {
    marginBottom: 16,
  },
  strong: {
    fontWeight: "bold",
    color: "#f5f0e8",
  },
  em: {
    fontStyle: "italic",
  },
  blockquote: {
    backgroundColor: "#1a1a1a",
    borderLeftWidth: 4,
    borderLeftColor: "#f59e0b",
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginVertical: 16,
    borderRadius: 8,
  },
  code_inline: {
    backgroundColor: "#1a1a1a",
    color: "#f59e0b",
    paddingHorizontal: 4,
    borderRadius: 4,
    fontFamily: "monospace",
  },
  code_block: {
    backgroundColor: "#1a1a1a",
    borderWidth: 1,
    borderColor: "#333",
    padding: 16,
    borderRadius: 12,
    marginVertical: 16,
    fontFamily: "monospace",
  },
  fence: {
    backgroundColor: "#1a1a1a",
    borderWidth: 1,
    borderColor: "#333",
    padding: 16,
    borderRadius: 12,
    marginVertical: 16,
    fontFamily: "monospace",
  },
  link: {
    color: "#f59e0b",
    textDecorationLine: "underline",
  },
  list_item: {
    marginVertical: 4,
  },
  bullet_list: {
    marginVertical: 8,
  },
  image: {
    width: width - 40,
    height: 200,
    borderRadius: 12,
    marginVertical: 16,
  },
});
