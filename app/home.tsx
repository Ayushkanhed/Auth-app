import { useRouter, type Href } from "expo-router";
import { useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Upload, FileText, LogOut, User, CheckCircle } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as DocumentPicker from "expo-document-picker";
import { z } from "zod";
import { generateObject } from "@rork-ai/toolkit-sdk";
import { useAuth } from "@/contexts/auth-context";
import { trpc } from "@/lib/trpc";

type PassportParsedData = {
  fullName?: string;
  passportNumber?: string;
  dateOfBirth?: string;
  nationality?: string;
  expiryDate?: string;
  issueDate?: string;
  sex?: string;
  placeOfBirth?: string;
  rawText?: string;
  confidence?: "low" | "medium" | "high";
  notes?: string;
};

const passportParsedSchema = z.object({
  fullName: z.string().optional(),
  passportNumber: z.string().optional(),
  dateOfBirth: z.string().optional(),
  nationality: z.string().optional(),
  expiryDate: z.string().optional(),
  issueDate: z.string().optional(),
  sex: z.string().optional(),
  placeOfBirth: z.string().optional(),
  rawText: z.string().optional(),
  confidence: z.enum(["low", "medium", "high"]).optional(),
  notes: z.string().optional(),
});

async function blobToDataUrl(blob: Blob): Promise<string> {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.onloadend = () => resolve(String(reader.result ?? ""));
    reader.readAsDataURL(blob);
  });
}

async function parsePassportFromImageDataUrl(params: {
  imageDataUrl: string;
}): Promise<PassportParsedData> {
  const { imageDataUrl } = params;

  console.log("[passport-parse] starting AI parse", {
    dataUrlPrefix: imageDataUrl.slice(0, 32),
  });

  const result = await generateObject({
    schema: passportParsedSchema,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: "You are an expert passport OCR assistant. Extract passport fields from the image. Return ONLY JSON that matches the schema. Dates can be in DD/MM/YYYY if visible. If uncertain, omit the field and set confidence low/medium/high. If the image is not a passport, set notes explaining why.",
          },
          { type: "image", image: imageDataUrl },
        ],
      },
    ],
  });

  console.log("[passport-parse] AI parse complete", result);
  return result;
}

export default function HomeScreen() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const [uploadedDocument, setUploadedDocument] = useState<string | null>(null);
  const [parsedData, setParsedData] = useState<PassportParsedData | null>(null);

  const uploadPassportMutation = trpc.auth.uploadPassport.useMutation();

  const handleLogout = async () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/");
        },
      },
    ]);
  };

  const greetingName = useMemo(() => {
    const first = user?.firstName ?? "";
    const last = user?.lastName ?? "";
    const full = `${first} ${last}`.trim();
    return full.length > 0 ? full : "there";
  }, [user?.firstName, user?.lastName]);

  const handleUploadPassport = async () => {
    if (!user?.id) {
      Alert.alert("Error", "You need to be logged in to upload a passport.");
      return;
    }

    try {
      console.log("[passport-upload] picking document");
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/*"],
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        console.log("[passport-upload] canceled");
        return;
      }

      const document = result.assets[0];
      console.log("[passport-upload] selected", {
        name: document.name,
        uri: document.uri,
        mimeType: document.mimeType,
        size: document.size,
      });

      setUploadedDocument(document.name);
      setParsedData(null);

      const mimeType = document.mimeType ?? "";

      let parsed: PassportParsedData = {
        notes: "",
      };

      if (mimeType.startsWith("image/")) {
        const fetchRes = await fetch(document.uri);
        const blob = await fetchRes.blob();
        const dataUrl = await blobToDataUrl(blob);

        parsed = await parsePassportFromImageDataUrl({ imageDataUrl: dataUrl });
      } else if (mimeType === "application/pdf") {
        parsed = {
          confidence: "low",
          notes:
            "PDF parsing is not supported in this build. Please upload a passport photo (image) for automatic extraction.",
        };
      } else {
        parsed = {
          confidence: "low",
          notes: "Unsupported file type. Please upload a passport image or PDF.",
        };
      }

      setParsedData(parsed);

      await uploadPassportMutation.mutateAsync({
        userId: user.id,
        documentUrl: document.uri,
        parsedData: JSON.stringify(parsed),
      });

      Alert.alert(
        "Uploaded",
        mimeType === "application/pdf"
          ? "Passport saved. For extraction, upload an image."
          : "Passport uploaded and parsed successfully!",
      );
    } catch (error: unknown) {
      console.error("[passport-upload] error", error);
      const message = error instanceof Error ? error.message : "Failed to upload passport";
      Alert.alert("Error", message);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={["#0A0E27", "#1A1F3A", "#0A0E27"]} style={styles.gradient}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <View style={styles.welcomeSection}>
              <View style={styles.avatarContainer}>
                <User size={32} color="#4C9EFF" />
              </View>
              <View style={styles.welcomeText}>
                <Text style={styles.greeting}>Welcome back!</Text>
                <TouchableOpacity
                  onPress={() => router.push("/user-details" as Href)}
                  activeOpacity={0.7}
                  testID="homeUserDetailsButton"
                >
                  <Text style={styles.userName} testID="homeGreetingText">
                    Hello {greetingName}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <LogOut size={20} color="#EF4444" />
            </TouchableOpacity>
          </View>

          <View style={styles.content}>
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.cardIconContainer}>
                  <FileText size={24} color="#4C9EFF" />
                </View>
                <Text style={styles.cardTitle}>Upload Passport</Text>
              </View>

              <Text style={styles.cardDescription}>
                Upload your passport photo or PDF document. We&apos;ll automatically extract your
                passport details.
              </Text>

              <TouchableOpacity
                testID="passportUploadButton"
                style={[styles.uploadButton, uploadPassportMutation.isPending && styles.buttonDisabled]}
                onPress={handleUploadPassport}
                disabled={uploadPassportMutation.isPending}
              >
                {uploadPassportMutation.isPending ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Upload size={20} color="#FFFFFF" />
                    <Text style={styles.uploadButtonText}>Choose File</Text>
                  </>
                )}
              </TouchableOpacity>

              {uploadedDocument && (
                <View style={styles.uploadedInfo} testID="uploadedPassportInfo">
                  <CheckCircle size={20} color="#10B981" />
                  <Text style={styles.uploadedText}>{uploadedDocument}</Text>
                </View>
              )}
            </View>

            {parsedData && (
              <View style={styles.card}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardIconContainer}>
                    <CheckCircle size={24} color="#10B981" />
                  </View>
                  <Text style={styles.cardTitle}>Parsed Passport Data</Text>
                </View>

                <View style={styles.dataGrid}>
                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>Full Name</Text>
                    <Text style={styles.dataValue}>{parsedData.fullName}</Text>
                  </View>

                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>Passport Number</Text>
                    <Text style={styles.dataValue}>{parsedData.passportNumber}</Text>
                  </View>

                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>Date of Birth</Text>
                    <Text style={styles.dataValue}>{parsedData.dateOfBirth}</Text>
                  </View>

                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>Nationality</Text>
                    <Text style={styles.dataValue}>{parsedData.nationality}</Text>
                  </View>

                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>Issue Date</Text>
                    <Text style={styles.dataValue}>{parsedData.issueDate}</Text>
                  </View>

                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>Expiry Date</Text>
                    <Text style={styles.dataValue}>{parsedData.expiryDate}</Text>
                  </View>

                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>Sex</Text>
                    <Text style={styles.dataValue}>{parsedData.sex}</Text>
                  </View>

                  <View style={styles.dataRow}>
                    <Text style={styles.dataLabel}>Place of Birth</Text>
                    <Text style={styles.dataValue}>{parsedData.placeOfBirth}</Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        </ScrollView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0A0E27",
  },
  gradient: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    padding: 24,
    paddingTop: 60,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 32,
  },
  welcomeSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatarContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "rgba(76, 158, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
  },
  welcomeText: {
    flex: 1,
  },
  greeting: {
    fontSize: 14,
    color: "#9CA3AF",
    marginBottom: 4,
  },
  userName: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#FFFFFF",
  },
  logoutButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(239, 68, 68, 0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    gap: 24,
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  cardIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(76, 158, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: "700" as const,
    color: "#FFFFFF",
  },
  cardDescription: {
    fontSize: 14,
    color: "#9CA3AF",
    lineHeight: 20,
    marginBottom: 20,
  },
  uploadButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4C9EFF",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  uploadButtonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#FFFFFF",
  },
  uploadedInfo: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 16,
    padding: 12,
    backgroundColor: "rgba(16, 185, 129, 0.1)",
    borderRadius: 8,
    gap: 8,
  },
  uploadedText: {
    fontSize: 14,
    color: "#10B981",
    fontWeight: "500" as const,
    flex: 1,
  },
  dataGrid: {
    gap: 16,
  },
  dataRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.05)",
  },
  dataLabel: {
    fontSize: 14,
    color: "#9CA3AF",
    fontWeight: "500" as const,
  },
  dataValue: {
    fontSize: 14,
    color: "#FFFFFF",
    fontWeight: "600" as const,
  },
});
