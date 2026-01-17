import { useRouter } from "expo-router";
import { useState } from "react";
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
} from "react-native";
import { KeyRound, Phone, Calendar, CreditCard, Lock, ArrowRight } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { trpc } from "@/lib/trpc";

const COUNTRY_CODES = [
  { code: "+1", country: "US" },
  { code: "+44", country: "UK" },
  { code: "+91", country: "IN" },
  { code: "+971", country: "UAE" },
];

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [step, setStep] = useState<"verify" | "reset">("verify");

  const [countryCode, setCountryCode] = useState("+1");
  const [phone, setPhone] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [passportNo, setPassportNo] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [userId, setUserId] = useState("");
  const [devOTP, setDevOTP] = useState("");

  const sendOTPMutation = trpc.auth.sendOTP.useMutation();
  const verifyForgotPasswordMutation = trpc.auth.verifyForgotPassword.useMutation();
  const resetPasswordMutation = trpc.auth.resetPassword.useMutation();

  const handleSendOTP = async () => {
    if (!phone || !dateOfBirth || !passportNo) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    if (dateOfBirth.length !== 10) {
      Alert.alert("Error", "Date of birth must be in DD/MM/YYYY format");
      return;
    }

    try {
      const result = await sendOTPMutation.mutateAsync({
        countryCode,
        phone,
      });
      setDevOTP(result.devOTP);
      Alert.alert("Success", `OTP sent! Dev OTP: ${result.devOTP}`);
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to send OTP");
    }
  };

  const handleVerify = async () => {
    if (!otp || otp.length !== 6) {
      Alert.alert("Error", "Please enter a valid 6-digit OTP");
      return;
    }

    try {
      const result = await verifyForgotPasswordMutation.mutateAsync({
        countryCode,
        phone,
        dateOfBirth,
        passportNo,
        otp,
      });

      setUserId(result.userId);
      setStep("reset");
    } catch (error: any) {
      Alert.alert("Error", error.message || "Verification failed");
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword || newPassword.length < 6) {
      Alert.alert("Error", "Password must be at least 6 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    try {
      await resetPasswordMutation.mutateAsync({
        userId,
        newPassword,
      });

      Alert.alert("Success", "Password reset successfully!", [
        {
          text: "OK",
          onPress: () => router.replace("/"),
        },
      ]);
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to reset password");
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
                <KeyRound size={32} color="#4C9EFF" />
              </View>
              <Text style={styles.title}>
                {step === "verify" ? "Forgot Password" : "Reset Password"}
              </Text>
              <Text style={styles.subtitle}>
                {step === "verify"
                  ? "Verify your identity to reset password"
                  : "Create a new password for your account"}
              </Text>
            </View>

            <View style={styles.form}>
              {step === "verify" ? (
                <>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Country Code</Text>
                    <View style={styles.countryCodeContainer}>
                      {COUNTRY_CODES.map((item) => (
                        <TouchableOpacity
                          key={item.code}
                          style={[
                            styles.countryCodeButton,
                            countryCode === item.code && styles.countryCodeButtonActive,
                          ]}
                          onPress={() => setCountryCode(item.code)}
                        >
                          <Text
                            style={[
                              styles.countryCodeText,
                              countryCode === item.code && styles.countryCodeTextActive,
                            ]}
                          >
                            {item.code}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Phone Number</Text>
                    <View style={styles.inputContainer}>
                      <Phone size={20} color="#6B7280" style={styles.inputIcon} />
                      <TextInput
                        style={styles.input}
                        placeholder="Enter phone number"
                        placeholderTextColor="#6B7280"
                        keyboardType="phone-pad"
                        value={phone}
                        onChangeText={setPhone}
                      />
                    </View>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Date of Birth (DD/MM/YYYY)</Text>
                    <View style={styles.inputContainer}>
                      <Calendar size={20} color="#6B7280" style={styles.inputIcon} />
                      <TextInput
                        style={styles.input}
                        placeholder="DD/MM/YYYY"
                        placeholderTextColor="#6B7280"
                        keyboardType="numbers-and-punctuation"
                        value={dateOfBirth}
                        onChangeText={setDateOfBirth}
                        maxLength={10}
                      />
                    </View>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Passport Number</Text>
                    <View style={styles.inputContainer}>
                      <CreditCard size={20} color="#6B7280" style={styles.inputIcon} />
                      <TextInput
                        style={styles.input}
                        placeholder="Enter passport number"
                        placeholderTextColor="#6B7280"
                        autoCapitalize="characters"
                        value={passportNo}
                        onChangeText={setPassportNo}
                      />
                    </View>
                  </View>

                  <TouchableOpacity
                    style={[styles.secondaryButton, sendOTPMutation.isPending && styles.buttonDisabled]}
                    onPress={handleSendOTP}
                    disabled={sendOTPMutation.isPending}
                  >
                    {sendOTPMutation.isPending ? (
                      <ActivityIndicator color="#4C9EFF" />
                    ) : (
                      <Text style={styles.secondaryButtonText}>Send OTP</Text>
                    )}
                  </TouchableOpacity>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Enter OTP</Text>
                    <View style={styles.inputContainer}>
                      <Lock size={20} color="#6B7280" style={styles.inputIcon} />
                      <TextInput
                        style={styles.input}
                        placeholder="6-digit code"
                        placeholderTextColor="#6B7280"
                        keyboardType="number-pad"
                        value={otp}
                        onChangeText={setOtp}
                        maxLength={6}
                      />
                    </View>
                    {devOTP && (
                      <Text style={styles.devOTPText}>Dev OTP: {devOTP}</Text>
                    )}
                  </View>

                  <TouchableOpacity
                    style={[styles.button, verifyForgotPasswordMutation.isPending && styles.buttonDisabled]}
                    onPress={handleVerify}
                    disabled={verifyForgotPasswordMutation.isPending}
                  >
                    {verifyForgotPasswordMutation.isPending ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <>
                        <Text style={styles.buttonText}>Verify</Text>
                        <ArrowRight size={20} color="#FFFFFF" />
                      </>
                    )}
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>New Password</Text>
                    <View style={styles.inputContainer}>
                      <Lock size={20} color="#6B7280" style={styles.inputIcon} />
                      <TextInput
                        style={styles.input}
                        placeholder="Enter new password"
                        placeholderTextColor="#6B7280"
                        secureTextEntry
                        value={newPassword}
                        onChangeText={setNewPassword}
                        autoCapitalize="none"
                      />
                    </View>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Confirm Password</Text>
                    <View style={styles.inputContainer}>
                      <Lock size={20} color="#6B7280" style={styles.inputIcon} />
                      <TextInput
                        style={styles.input}
                        placeholder="Confirm new password"
                        placeholderTextColor="#6B7280"
                        secureTextEntry
                        value={confirmPassword}
                        onChangeText={setConfirmPassword}
                        autoCapitalize="none"
                      />
                    </View>
                  </View>

                  <TouchableOpacity
                    style={[styles.button, resetPasswordMutation.isPending && styles.buttonDisabled]}
                    onPress={handleResetPassword}
                    disabled={resetPasswordMutation.isPending}
                  >
                    {resetPasswordMutation.isPending ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <>
                        <Text style={styles.buttonText}>Reset Password</Text>
                        <ArrowRight size={20} color="#FFFFFF" />
                      </>
                    )}
                  </TouchableOpacity>
                </>
              )}

              <TouchableOpacity
                style={styles.linkButton}
                onPress={() => router.back()}
              >
                <Text style={styles.linkText}>Back to Sign In</Text>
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
    maxWidth: 300,
  },
  form: {
    width: "100%",
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#E5E7EB",
    marginBottom: 8,
  },
  countryCodeContainer: {
    flexDirection: "row",
    gap: 12,
  },
  countryCodeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.1)",
    alignItems: "center",
  },
  countryCodeButtonActive: {
    backgroundColor: "rgba(76, 158, 255, 0.2)",
    borderColor: "#4C9EFF",
  },
  countryCodeText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#9CA3AF",
  },
  countryCodeTextActive: {
    color: "#4C9EFF",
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
  devOTPText: {
    marginTop: 8,
    fontSize: 12,
    color: "#10B981",
    fontWeight: "600" as const,
  },
  secondaryButton: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(76, 158, 255, 0.1)",
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#4C9EFF",
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: "600" as const,
    color: "#4C9EFF",
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#4C9EFF",
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600" as const,
    color: "#FFFFFF",
  },
  linkButton: {
    alignItems: "center",
    marginTop: 16,
  },
  linkText: {
    fontSize: 14,
    color: "#4C9EFF",
    fontWeight: "500" as const,
  },
});
