// app/social/new.tsx
import React, { useState } from "react";
import { View, TextInput, TouchableOpacity, Text, Alert } from "react-native";
import { useSocialFeed } from "../../hooks/useSocial";
import { useRouter } from "expo-router";

export default function NewPost() {
  const [content, setContent] = useState("");
  const { createPost } = useSocialFeed();
  const router = useRouter();

  const submit = async () => {
    if (!content.trim()) return Alert.alert("Say something");
    await createPost({ content: content.trim(), privacy: "public" });
    router.back();
  };

  return (
    <View style={{ flex: 1, padding: 16, backgroundColor: "#fff" }}>
      <Text style={{ fontSize: 18, fontWeight: "800", marginBottom: 12 }}>New Post</Text>
      <TextInput
        value={content}
        onChangeText={setContent}
        placeholder="Share your workout or tips..."
        multiline
        style={{ minHeight: 140, borderWidth: 1, borderColor: "#eee", borderRadius: 10, padding: 12 }}
      />
      <TouchableOpacity onPress={submit} style={{ backgroundColor: "#111", padding: 14, borderRadius: 12, alignItems: "center", marginTop: 12 }}>
        <Text style={{ color: "#fff", fontWeight: "800" }}>Post</Text>
      </TouchableOpacity>
    </View>
  );
}
