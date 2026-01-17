import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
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
import { Phone, Lock, ArrowRight } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useAuth } from "@/contexts/auth-context";
import { trpc } from "@/lib/trpc";
import { formatUsPhoneFromDigits, getDigitsOnly, limitDigits } from "@/lib/phone";

const COUNTRY_CODES = [
  { code: "+1", country: "US" },
  { code: "+44", country: "UK" },
  { code: "+91", country: "IN" },
  { code: "+971", country: "UAE" },
];

export default function SignInScreen() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [countryCode, setCountryCode] = useState<string>("+1");
  const [phoneDigits, setPhoneDigits] = useState<string>("");
  const [otp, setOtp] = useState<string>("");
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [devOTP, setDevOTP] = useState<string>("");

  const sendOTPMutation = trpc.auth.sendOTP.useMutation();
  const verifyOTPMutation = trpc.auth.verifyOTP.useMutation();

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      router.replace("/home");
    }
  }, [isAuthenticated, authLoading, router]);

  const phoneValue = useMemo(() => {
    if (countryCode === "+1") return formatUsPhoneFromDigits(phoneDigits);
    return phoneDigits;
  }, [countryCode, phoneDigits]);

  const handlePhoneChange = (text: string) => {
    if (countryCode === "+1") {
      const digits = limitDigits(getDigitsOnly(text), 10);
      setPhoneDigits(digits);
      return;
    }

    setPhoneDigits(text);
  };

  const handleSendOTP = async () => {
    if (countryCode === "+1") {
      if (!phoneDigits || phoneDigits.length < 10) {
        Alert.alert("Error", "Please enter a valid US phone number");
        return;
      }
    } else {
      if (!phoneDigits || phoneDigits.length < 6) {
        Alert.alert("Error", "Please enter a valid phone number");
        return;
      }
    }

    try {
      const result = await sendOTPMutation.mutateAsync({
        countryCode,
        phone: phoneDigits,
      });
      setOtpSent(true);
      setDevOTP(result.devOTP);
      Alert.alert("Success", `OTP sent! Dev OTP: ${result.devOTP}`);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to send OTP";
      Alert.alert("Error", message);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      Alert.alert("Error", "Please enter a valid 6-digit OTP");
      return;
    }

    try {
      const result = await verifyOTPMutation.mutateAsync({
        countryCode,
        phone: phoneDigits,
        otp,
      });

      if (result.userExists && result.user) {
        router.push({
          pathname: "/create-password",
          params: {
            countryCode,
            phone: phoneDigits,
            isLogin: "true",
            userId: result.user.id,
            firstName: result.user.firstName,
            lastName: result.user.lastName,
          },
        });
      } else {
        router.push({
          pathname: "/signup",
          params: { countryCode, phone: phoneDigits },
        });
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Invalid OTP";
      Alert.alert("Error", message);
    }
  };

  if (authLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4C9EFF" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={["#0A0E27", "#1A1F3A", "#0A0E27"]} style={styles.gradient}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.container}
        >
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
            <View style={styles.header}>
              <View style={styles.iconContainer}>
                <Lock size={32} color="#4C9EFF" />
              </View>
              <Text style={styles.title}>Secure Access</Text>
              <Text style={styles.subtitle}>
                {otpSent ? "Enter the OTP sent to your phone" : "Sign in with your phone number"}
              </Text>
            </View>

            <View style={styles.form}>
              {!otpSent ? (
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
                          onPress={() => {
                            setCountryCode(item.code);
                            setPhoneDigits("");
                          }}
                          testID={`countryCodeButton_${item.code}`}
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
                        placeholder={countryCode === "+1" ? "123-456-7890" : "Enter phone number"}
                        placeholderTextColor="#6B7280"
                        keyboardType="phone-pad"
                        value={phoneValue}
                        onChangeText={handlePhoneChange}
                        maxLength={countryCode === "+1" ? 12 : 18}
                        testID="signinPhoneInput"
                      />
                    </View>
                  </View>

                  <TouchableOpacity
                    style={[styles.button, sendOTPMutation.isPending && styles.buttonDisabled]}
                    onPress={handleSendOTP}
                    disabled={sendOTPMutation.isPending}
                    testID="signinSendOtpButton"
                  >
                    {sendOTPMutation.isPending ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <>
                        <Text style={styles.buttonText}>Send OTP</Text>
                        <ArrowRight size={20} color="#FFFFFF" />
                      </>
                    )}
                  </TouchableOpacity>
                </>
              ) : (
                <>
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
                        testID="signinOtpInput"
                      />
                    </View>
                    {devOTP ? <Text style={styles.devOTPText}>Dev OTP: {devOTP}</Text> : null}
                  </View>

                  <TouchableOpacity
                    style={[styles.button, verifyOTPMutation.isPending && styles.buttonDisabled]}
                    onPress={handleVerifyOTP}
                    disabled={verifyOTPMutation.isPending}
                    testID="signinVerifyOtpButton"
                  >
                    {verifyOTPMutation.isPending ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <>
                        <Text style={styles.buttonText}>Verify OTP</Text>
                        <ArrowRight size={20} color="#FFFFFF" />
                      </>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.linkButton}
                    onPress={() => {
                      setOtpSent(false);
                      setOtp("");
                    }}
                    testID="signinChangePhoneLink"
                  >
                    <Text style={styles.linkText}>Change Phone Number</Text>
                  </TouchableOpacity>
                </>
              )}

              <TouchableOpacity
                style={styles.linkButton}
                onPress={() => router.push("/forgot-password")}
                testID="signinForgotPasswordLink"
              >
                <Text style={styles.linkText}>Forgot Password?</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.linkButton, { marginTop: 20 }]}
                onPress={() => router.replace("/")}
                testID="signinBackToWelcomeLink"
              >
                <Text style={[styles.linkText, { color: "#9CA3AF" }]}>Back to Welcome</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0A0E27",
  },
  header: {
    alignItems: "center",
    marginBottom: 48,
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
    marginBottom: 24,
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
