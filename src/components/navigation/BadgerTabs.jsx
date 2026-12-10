import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BadgerNewsScreen from '../screens/BadgerNewsScreen';
import BadgerPreferencesScreen from '../screens/BadgerPreferencesScreen';
import BadgerArticleScreen from '../screens/BadgerArticleScreen';

const Tabs = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
function BadgerNewsStack() {
  return <Stack.Navigator>
    <Stack.Screen name="Stories" component={BadgerNewsScreen} options={{ title: 'News' }} />
    <Stack.Screen name="Article" component={BadgerArticleScreen} />
  </Stack.Navigator>;
}
export default function BadgerTabs() {
  return <Tabs.Navigator screenOptions={{ tabBarIcon: () => null, tabBarIconStyle: { display: 'none' } }}>
    <Tabs.Screen name="News" component={BadgerNewsStack} options={{ headerShown: false }} />
    <Tabs.Screen name="Preferences" component={BadgerPreferencesScreen} />
  </Tabs.Navigator>;
}
