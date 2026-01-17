import { Link, Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Oops!" }} />
      <LinearGradient colors={["#0A0E27", "#1A1F3A", "#0A0E27"]} style={styles.gradient}>
        <View style={styles.container}>
          <Text style={styles.title}>This screen doesn&apos;t exist.</Text>
          <Link href="/" style={styles.link}>
            <Text style={styles.linkText}>Go to sign in</Text>
          </Link>
        </View>
      </LinearGradient>
    </>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: "600" as const,
    color: "#FFFFFF",
  },
  link: {
    marginTop: 15,
    paddingVertical: 15,
  },
  linkText: {
    fontSize: 16,
    color: "#4C9EFF",
    fontWeight: "500" as const,
  },
});
