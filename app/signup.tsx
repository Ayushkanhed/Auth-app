import { useRouter, useLocalSearchParams } from "expo-router";
import { useMemo, useState } from "react";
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
import { User, Mail, Calendar, CreditCard, ArrowRight } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { trpc } from "@/lib/trpc";
import { formatUsPhoneFromDigits, getDigitsOnly, limitDigits } from "@/lib/phone";

const COUNTRY_CODES = [
  { code: "+1", country: "US" },
  { code: "+44", country: "UK" },
  { code: "+91", country: "IN" },
  { code: "+971", country: "UAE" },
];

export default function SignUpScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const initialCountryCode = (params.countryCode as string) || "+1";
  const initialPhone = (params.phone as string) || "";

  const [countryCode, setCountryCode] = useState<string>(initialCountryCode);
  const [phoneDigits, setPhoneDigits] = useState<string>(getDigitsOnly(initialPhone));
  const [firstName, setFirstName] = useState("");
  const [middleName, setMiddleName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [email, setEmail] = useState("");
  const [passportNo, setPassportNo] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [devOTP, setDevOTP] = useState("");

  const sendOTPMutation = trpc.auth.sendOTP.useMutation();
  const verifyOTPMutation = trpc.auth.verifyOTP.useMutation();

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

    if (!firstName || !lastName || !dateOfBirth || !passportNo) {
      Alert.alert("Error", "Please fill in all required fields");
      return;
    }

    if (dateOfBirth.length !== 10) {
      Alert.alert("Error", "Date of birth must be in DD/MM/YYYY format");
      return;
    }

    try {
      const result = await sendOTPMutation.mutateAsync({
        countryCode,
        phone: phoneDigits,
      });
      setOtpSent(true);
      setDevOTP(result.devOTP);
      Alert.alert("Success", `OTP sent! Dev OTP: ${result.devOTP}`);
    } catch (error: any) {
      Alert.alert("Error", error.message || "Failed to send OTP");
    }
  };

  const handleVerifyAndContinue = async () => {
    if (!otp || otp.length !== 6) {
      Alert.alert("Error", "Please enter a valid 6-digit OTP");
      return;
    }

    try {
      await verifyOTPMutation.mutateAsync({
        countryCode,
        phone: phoneDigits,
        otp,
      });

      router.push({
        pathname: "/create-password",
        params: {
          countryCode,
          phone: phoneDigits,
          firstName,
          middleName,
          lastName,
          dateOfBirth,
          email,
          passportNo,
          isLogin: "false",
        },
      });
    } catch (error: any) {
      Alert.alert("Error", error.message || "Invalid OTP");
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
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.header}>
              <View style={styles.iconContainer}>
                <User size={32} color="#4C9EFF" />
              </View>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>
                {otpSent ? "Verify OTP to complete signup" : "Enter your details to get started"}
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
                            if (!initialPhone) setPhoneDigits("");
                          }}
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
                    <Text style={styles.label}>Phone Number *</Text>
                    <View style={styles.inputContainer}>
                      <TextInput
                        style={styles.input}
                        placeholder={countryCode === "+1" ? "123-456-7890" : "Phone number"}
                        placeholderTextColor="#6B7280"
                        keyboardType="phone-pad"
                        value={phoneValue}
                        onChangeText={handlePhoneChange}
                        editable={!initialPhone}
                        maxLength={countryCode === "+1" ? 12 : 18}
                        testID="signupPhoneInput"
                      />
                    </View>
                  </View>

                  <View style={styles.row}>
                    <View style={[styles.inputGroup, styles.flex1]}>
                      <Text style={styles.label}>First Name *</Text>
                      <View style={styles.inputContainer}>
                        <TextInput
                          style={styles.input}
                          placeholder="First name"
                          placeholderTextColor="#6B7280"
                          value={firstName}
                          onChangeText={setFirstName}
                        />
                      </View>
                    </View>

                    <View style={[styles.inputGroup, styles.flex1]}>
                      <Text style={styles.label}>Middle Name</Text>
                      <View style={styles.inputContainer}>
                        <TextInput
                          style={styles.input}
                          placeholder="Middle name"
                          placeholderTextColor="#6B7280"
                          value={middleName}
                          onChangeText={setMiddleName}
                        />
                      </View>
                    </View>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Last Name *</Text>
                    <View style={styles.inputContainer}>
                      <TextInput
                        style={styles.input}
                        placeholder="Last name"
                        placeholderTextColor="#6B7280"
                        value={lastName}
                        onChangeText={setLastName}
                      />
                    </View>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Date of Birth (DD/MM/YYYY) *</Text>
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
                    <Text style={styles.label}>Email (Optional)</Text>
                    <View style={styles.inputContainer}>
                      <Mail size={20} color="#6B7280" style={styles.inputIcon} />
                      <TextInput
                        style={styles.input}
                        placeholder="email@example.com"
                        placeholderTextColor="#6B7280"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={email}
                        onChangeText={setEmail}
                      />
                    </View>
                  </View>

                  <View style={styles.inputGroup}>
                    <Text style={styles.label}>Passport Number *</Text>
                    <View style={styles.inputContainer}>
                      <CreditCard size={20} color="#6B7280" style={styles.inputIcon} />
                      <TextInput
                        style={styles.input}
                        placeholder="Passport number"
                        placeholderTextColor="#6B7280"
                        autoCapitalize="characters"
                        value={passportNo}
                        onChangeText={setPassportNo}
                      />
                    </View>
                  </View>

                  <TouchableOpacity
                    style={[styles.button, sendOTPMutation.isPending && styles.buttonDisabled]}
                    onPress={handleSendOTP}
                    disabled={sendOTPMutation.isPending}
                  >
                    {sendOTPMutation.isPending ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <>
                        <Text style={styles.buttonText}>Continue</Text>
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
                    style={[styles.button, verifyOTPMutation.isPending && styles.buttonDisabled]}
                    onPress={handleVerifyAndContinue}
                    disabled={verifyOTPMutation.isPending}
                  >
                    {verifyOTPMutation.isPending ? (
                      <ActivityIndicator color="#FFFFFF" />
                    ) : (
                      <>
                        <Text style={styles.buttonText}>Verify & Continue</Text>
                        <ArrowRight size={20} color="#FFFFFF" />
                      </>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.linkButton}
                    onPress={() => setOtpSent(false)}
                  >
                    <Text style={styles.linkText}>Resend OTP</Text>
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
    padding: 24,
    paddingTop: 60,
  },
  header: {
    alignItems: "center",
    marginBottom: 32,
  },
  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "rgba(76, 158, 255, 0.1)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "700" as const,
    color: "#FFFFFF",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: "#9CA3AF",
    textAlign: "center",
  },
  form: {
    width: "100%",
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  flex1: {
    flex: 1,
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
    paddingVertical: 14,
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
