import { useRouter } from "expo-router";
import { useMemo, type ReactNode } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  ChevronLeft,
  ShieldCheck,
  Phone,
  Mail,
  Calendar,
  CreditCard,
  Fingerprint,
  ScanFace,
} from "lucide-react-native";
import { useAuth } from "@/contexts/auth-context";
import { formatUsPhoneFromDigits } from "@/lib/phone";

function DetailRow(props: { label: string; value?: string; icon: ReactNode; testID?: string }) {
  const { label, value, icon, testID } = props;

  return (
    <View style={styles.row} testID={testID}>
      <View style={styles.rowLeft}>
        <View style={styles.rowIcon}>{icon}</View>
        <Text style={styles.rowLabel}>{label}</Text>
      </View>
      <Text style={styles.rowValue} numberOfLines={1}>
        {value && value.trim().length > 0 ? value : "—"}
      </Text>
    </View>
  );
}

export default function UserDetailsScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const fullName = useMemo(() => {
    const first = user?.firstName ?? "";
    const middle = user?.middleName ?? "";
    const last = user?.lastName ?? "";
    return [first, middle, last].map((s) => s.trim()).filter(Boolean).join(" ") || "Your Profile";
  }, [user?.firstName, user?.middleName, user?.lastName]);

  const phoneDisplay = useMemo(() => {
    const cc = user?.countryCode ?? "";
    const phone = user?.phone ?? "";

    if (cc === "+1") {
      return `${cc} ${formatUsPhoneFromDigits(phone)}`.trim();
    }

    return `${cc} ${phone}`.trim();
  }, [user?.countryCode, user?.phone]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient colors={["#0A0E27", "#12183A", "#0A0E27"]} style={styles.gradient}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
            testID="userDetailsBackButton"
          >
            <ChevronLeft size={22} color="#E5E7EB" />
          </TouchableOpacity>

          <View style={styles.headerTitleWrap}>
            <Text style={styles.headerTitle} numberOfLines={1} testID="userDetailsTitle">
              {fullName}
            </Text>
            <View style={styles.headerBadge}>
              <ShieldCheck size={14} color="#9AE6FF" />
              <Text style={styles.headerBadgeText}>Verified</Text>
            </View>
          </View>

          <View style={styles.headerRightSpacer} />
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.card} testID="userDetailsCard">
            <Text style={styles.cardTitle}>Account Details</Text>

            <DetailRow
              label="User ID"
              value={user?.id}
              icon={<ShieldCheck size={18} color="#4C9EFF" />}
              testID="userDetailsRow_userId"
            />

            <DetailRow
              label="Phone"
              value={phoneDisplay}
              icon={<Phone size={18} color="#4C9EFF" />}
              testID="userDetailsRow_phone"
            />

            <DetailRow
              label="Email"
              value={user?.email}
              icon={<Mail size={18} color="#4C9EFF" />}
              testID="userDetailsRow_email"
            />

            <DetailRow
              label="Date of birth"
              value={user?.dateOfBirth}
              icon={<Calendar size={18} color="#4C9EFF" />}
              testID="userDetailsRow_dob"
            />

            <DetailRow
              label="Passport number"
              value={user?.passportNo}
              icon={<CreditCard size={18} color="#4C9EFF" />}
              testID="userDetailsRow_passportNo"
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Security</Text>

            <DetailRow
              label="Face authentication"
              value={user?.faceAuthEnabled ? "Enabled" : "Off"}
              icon={<ScanFace size={18} color="#10B981" />}
              testID="userDetailsRow_faceAuth"
            />

            <DetailRow
              label="Fingerprint"
              value={user?.fingerprintEnabled ? "Enabled" : "Off"}
              icon={<Fingerprint size={18} color="#10B981" />}
              testID="userDetailsRow_fingerprint"
            />
          </View>

          {!user ? (
            <View style={styles.emptyState} testID="userDetailsEmptyState">
              <Text style={styles.emptyTitle}>You&apos;re not signed in</Text>
              <Text style={styles.emptySubtitle}>Please sign in again to view your profile.</Text>
              <TouchableOpacity
                style={styles.emptyButton}
                onPress={() => router.replace("/")}
                testID="userDetailsGoWelcomeButton"
              >
                <Text style={styles.emptyButtonText}>Go to Welcome</Text>
              </TouchableOpacity>
            </View>
          ) : null}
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
  header: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleWrap: {
    flex: 1,
    paddingHorizontal: 14,
  },
  headerTitle: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800" as const,
    letterSpacing: -0.2,
  },
  headerBadge: {
    marginTop: 6,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: "rgba(154, 230, 255, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(154, 230, 255, 0.18)",
  },
  headerBadgeText: {
    color: "#CFF4FF",
    fontSize: 12,
    fontWeight: "700" as const,
  },
  headerRightSpacer: {
    width: 44,
    height: 44,
  },
  content: {
    padding: 16,
    paddingBottom: 28,
    gap: 14,
  },
  card: {
    backgroundColor: "rgba(255, 255, 255, 0.05)",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.10)",
  },
  cardTitle: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800" as const,
    marginBottom: 12,
    letterSpacing: 0.2,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.06)",
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
    paddingRight: 12,
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "rgba(76, 158, 255, 0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  rowLabel: {
    color: "rgba(229, 231, 235, 0.86)",
    fontSize: 13,
    fontWeight: "700" as const,
  },
  rowValue: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700" as const,
    maxWidth: 160,
    textAlign: "right",
  },
  emptyState: {
    marginTop: 4,
    padding: 16,
    borderRadius: 20,
    backgroundColor: "rgba(239, 68, 68, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.22)",
  },
  emptyTitle: {
    color: "#FEE2E2",
    fontSize: 16,
    fontWeight: "800" as const,
    marginBottom: 6,
  },
  emptySubtitle: {
    color: "rgba(254, 226, 226, 0.85)",
    fontSize: 13,
    lineHeight: 18,
  },
  emptyButton: {
    marginTop: 12,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.10)",
    alignItems: "center",
    justifyContent: "center",
  },
  emptyButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800" as const,
  },
});
