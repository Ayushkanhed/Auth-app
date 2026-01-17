import { useRouter, useLocalSearchParams } from "expo-router";
import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
  Switch,
} from "react-native";
import { Lock, Eye, EyeOff, Fingerprint, ScanFace, CheckCircle2 } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as LocalAuthentication from "expo-local-authentication";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/contexts/auth-context";

export default function CreatePasswordScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { login } = useAuth();

  const isLogin = params.isLogin === "true";
  const countryCode = params.countryCode as string;
  const phone = params.phone as string;

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [faceAuthEnabled, setFaceAuthEnabled] = useState(false);
  const [fingerprintEnabled, setFingerprintEnabled] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState<string>("");

  const signupMutation = trpc.auth.signup.useMutation();

  useEffect(() => {
    checkBiometricSupport();
  }, []);

  const checkBiometricSupport = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      const types = await LocalAuthentication.supportedAuthenticationTypesAsync();

      if (compatible && enrolled) {
        setBiometricAvailable(true);
        if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
          setBiometricType("face");
        } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
          setBiometricType("fingerprint");
        }
      }
    } catch (error) {
      console.log("Biometric check error:", error);
    }
  };

  const handleContinue = async () => {
    if (isLogin) {
      if (!password) {
        Alert.alert("Error", "Please enter your password");
        return;
      }

      const userId = params.userId as string;
      const firstName = params.firstName as string;
      const lastName = params.lastName as string;

      await login({
        id: userId,
        firstName,
        lastName,
        phone,
        countryCode,
      });

      router.replace("/home");
      return;
    }

    if (!password || password.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    try {
      const result = await signupMutation.mutateAsync({
        countryCode,
        phone,
        firstName: params.firstName as string,
        middleName: params.middleName as string,
        lastName: params.lastName as string,
        dateOfBirth: params.dateOfBirth as string,
        email: params.email as string,
        passportNo: params.passportNo as string,
        password,
        faceAuthEnabled,
        fingerprintEnabled,
      });

      await login({
        id: result.user.id,
        firstName: result.user.firstName,
        lastName: result.user.lastName,
        phone: result.user.phone,
        countryCode,
      });

      Alert.alert("Success", "Account created successfully!", [
        {
          text: "OK",
          onPress: () => router.replace("/home"),
        },
      ]);
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to create account");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={["#0A0E27", "#1A1F3A", "#0A0E27"]} style={styles.gradient}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.container}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.header}>
              <View style={styles.iconContainer}>
                <Lock size={32} color="#4C9EFF" />
              </View>
              <Text style={styles.title}>
                {isLogin ? "Enter Password" : "Create Password"}
              </Text>
              <Text style={styles.subtitle}>
                {isLogin
                  ? "Enter your password to continue"
                  : "Set up security for your account"}
              </Text>
            </View>

            <View style={styles.form}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Password</Text>
                <View style={styles.inputContainer}>
                  <Lock size={20} color="#6B7280" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="Enter password"
                    placeholderTextColor="#6B7280"
                    secureTextEntry={!showPassword}
                    value={password}
                    onChangeText={setPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                    {showPassword ? (
                      <EyeOff size={20} color="#6B7280" />
                    ) : (
                      <Eye size={20} color="#6B7280" />
                    )}
                  </TouchableOpacity>
                </View>
              </View>

              {!isLogin && (
                <>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Confirm Password</Text>
                    <View style={styles.inputContainer}>
                      <Lock size={20} color="#6B7280" style={styles.inputIcon} />
                      <TextInput
                        style={styles.input}
                        placeholder="Confirm password"
                        placeholderTextColor="#6B7280"
                        secureTextEntry={!showPassword}
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        autoCapitalize="none"
                      />
                    </View>
                  </View>

                  {biometricAvailable && (
                    <View style={styles.biometricSection}>
                      <Text style={styles.sectionTitle}>Biometric Authentication</Text>

                      {(biometricType === "face" || biometricType === "") && (
                        <View style={styles.biometricOption}>
                          <View style={styles.biometricLeft}>
                            <View style={styles.biometricIcon}>
                              <ScanFace size={24} color="#4C9EFF" />
                            </View>
                            <View>
                              <Text style={styles.biometricTitle}>Face ID</Text>
                              <Text style={styles.biometricDescription}>
                                Use Face ID to unlock
                              </Text>
                            </View>
                          </View>
                          <Switch
                            value={faceAuthEnabled}
                            onValueChange={setFaceAuthEnabled}
                            trackColor={{ false: "#374151", true: "#4C9EFF" }}
                            thumbColor="#FFFFFF"
                          />
                        </View>
                      )}

                      {(biometricType === "fingerprint" || biometricType === "") && (
                        <View style={styles.biometricOption}>
                          <View style={styles.biometricLeft}>
                            <View style={styles.biometricIcon}>
                              <Fingerprint size={24} color="#4C9EFF" />
                            </View>
                            <View>
                              <Text style={styles.biometricTitle}>Fingerprint</Text>
                              <Text style={styles.biometricDescription}>
                                Use fingerprint to unlock
                              </Text>
                            </View>
                          </View>
                          <Switch
                            value={fingerprintEnabled}
                            onValueChange={setFingerprintEnabled}
                            trackColor={{ false: "#374151", true: "#4C9EFF" }}
                            thumbColor="#FFFFFF"
                          />
                        </View>
                      )}
                    </View>
                  )}
                </>
              )}

              <TouchableOpacity
                style={[styles.button, signupMutation.isPending && styles.buttonDisabled]}
                onPress={handleContinue}
                disabled={signupMutation.isPending}
              >
                {signupMutation.isPending ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Text style={styles.buttonText}>
                      {isLogin ? "Sign In" : "Create Account"}
                    </Text>
                    <CheckCircle2 size={20} color="#FFFFFF" />
                  </>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 24,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(76, 158, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#9CA3AF",
    textAlign: "center",
  },
  form: {
    width: "100%",
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#E5E7EB",
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    paddingHorizontal: 16,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 16,
    fontSize: 16,
    color: "#FFFFFF",
  },
  biometricSection: {
    marginBottom: 24,
    padding: 20,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "rgba(76, 158, 255, 0.2)",
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#FFFFFF",
    marginBottom: 16,
  },
  biometricOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  biometricLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  biometricIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(76, 158, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  biometricTitle: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#FFFFFF",
    marginBottom: 2,
  },
  biometricDescription: {
    fontSize: 13,
    color: "#9CA3AF",
  },
  button: {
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
  buttonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#FFFFFF",
  },
});
