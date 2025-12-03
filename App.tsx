import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import CameraScreen from "./src/CameraScreen";
import PreviewScreen from "./src/PreviewScreen";
import { StatusBar } from "expo-status-bar";

export type RootStackParamList = {
  Camera: undefined;
  Preview: { uri: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      <Stack.Navigator screenOptions={{ headerShown: true }}>
        <Stack.Screen
          name="Camera"
          component={CameraScreen}
          options={{ title: "Scan Document", headerShown: false }}
        />
        <Stack.Screen
          name="Preview"
          component={PreviewScreen}
          options={{ title: "Preview", headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
