import { useContext } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import BadgerNewsContext from '../BadgerNewsContext';
export default function BadgerPreferencesScreen() {
  const { tags, prefs, setPrefs, loading, error } = useContext(BadgerNewsContext);
  return <ScrollView contentContainerStyle={styles.page}>
    <Text>Choose the news you would like to see.</Text>
    {error && <Text accessibilityRole="alert">{error}</Text>}
    {loading && <Text>Loading preferences...</Text>}
    {tags.map(tag => <View key={tag} style={styles.row}>
      <Text style={styles.label}>{tag}</Text>
      <Switch accessibilityLabel={`Include ${tag}`} value={prefs[tag] !== false}
        onValueChange={value => setPrefs(previous => ({ ...previous, [tag]: value }))} />
    </View>)}
  </ScrollView>;
}
const styles = StyleSheet.create({ page: { padding: 20, gap: 16 }, row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, label: { flex: 1, fontSize: 18 } });
