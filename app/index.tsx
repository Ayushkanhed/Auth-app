import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Platform,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowRight, ShieldCheck, UserPlus } from "lucide-react-native";
import { useAuth } from "@/contexts/auth-context";

export default function WelcomeScreen() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  const glowAnim = useRef<Animated.Value>(new Animated.Value(0)).current;

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/home");
    }
  }, [isAuthenticated, isLoading, router]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: Platform.OS !== "web",
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1800,
          useNativeDriver: Platform.OS !== "web",
        }),
      ]),
    );

    loop.start();
    return () => loop.stop();
  }, [glowAnim]);

  const orbScale = useMemo(() => {
    return glowAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });
  }, [glowAnim]);

  const orbOpacity = useMemo(() => {
    return glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0.7] });
  }, [glowAnim]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={["#070A1C", "#0E1432", "#070A1C"]} style={styles.gradient}>
        <View style={styles.container} testID="welcomeScreen">
          <View style={styles.hero}>
            <View style={styles.orbWrap} pointerEvents="none">
              <Animated.View
                style={[
                  styles.orb,
                  {
                    opacity: orbOpacity,
                    transform: [{ scale: orbScale }],
                  },
                ]}
              />
              <View style={[styles.orb, styles.orb2]} />
              <View style={[styles.orb, styles.orb3]} />
            </View>

            <View style={styles.brandRow}>
              <View style={styles.brandBadge}>
                <ShieldCheck size={18} color="#9AE6FF" />
                <Text style={styles.brandBadgeText}>Passport Vault</Text>
              </View>
            </View>

            <Text style={styles.title} testID="welcomeTitle">
              Welcome
            </Text>
            <Text style={styles.subtitle} testID="welcomeSubtitle">
              Secure sign-in and smart passport upload in one place.
            </Text>

            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => router.push("/signin")}
                testID="welcomeSignInButton"
              >
                <Text style={styles.primaryButtonText}>Sign in</Text>
                <ArrowRight size={18} color="#0B1225" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => router.push("/signup")}
                testID="welcomeSignUpButton"
              >
                <UserPlus size={18} color="#9AE6FF" />
                <Text style={styles.secondaryButtonText}>Create account</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              By continuing, you agree to keep your credentials private.
            </Text>
          </View>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#070A1C",
  },
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 24,
    justifyContent: "space-between",
  },
  hero: {
    paddingTop: 16,
  },
  orbWrap: {
    position: "absolute",
    top: -40,
    left: -40,
    right: -40,
    height: 280,
  },
  orb: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: "rgba(154, 230, 255, 0.18)",
    top: 10,
    left: 10,
  },
  orb2: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(76, 158, 255, 0.14)",
    top: 70,
    left: 180,
  },
  orb3: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(16, 185, 129, 0.10)",
    top: 130,
    left: 40,
  },
  brandRow: {
    flexDirection: "row",
    justifyContent: "flex-start",
    marginBottom: 26,
  },
  brandBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
  },
  brandBadgeText: {
    color: "#E5E7EB",
    fontWeight: "700" as const,
    letterSpacing: 0.2,
  },
  title: {
    fontSize: 44,
    fontWeight: "800" as const,
    color: "#FFFFFF",
    letterSpacing: -0.6,
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: "rgba(229, 231, 235, 0.78)",
    lineHeight: 22,
    maxWidth: 320,
  },
  actions: {
    marginTop: 28,
    gap: 14,
  },
  primaryButton: {
    height: 56,
    borderRadius: 16,
    backgroundColor: "#9AE6FF",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    shadowColor: "#9AE6FF",
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 10 },
    elevation: 3,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: "800" as const,
    color: "#0B1225",
    letterSpacing: 0.2,
  },
  secondaryButton: {
    height: 56,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: "700" as const,
    color: "#E5E7EB",
  },
  footer: {
    paddingBottom: 10,
  },
  footerText: {
    fontSize: 12,
    color: "rgba(156, 163, 175, 0.8)",
    lineHeight: 18,
  },
});
