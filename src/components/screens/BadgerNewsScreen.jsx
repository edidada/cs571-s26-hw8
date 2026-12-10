import { useContext } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import BadgerNewsContext from '../BadgerNewsContext';
const imageBase = 'https://raw.githubusercontent.com/CS571-S26/hw8-api-static-content/main/';
export default function BadgerNewsScreen({ navigation }) {
  const { articles, prefs, loading, error } = useContext(BadgerNewsContext);
  const visible = articles.filter(article => article.tags.every(tag => prefs[tag] !== false));
  return <FlatList data={visible} keyExtractor={article => String(article.id)} contentContainerStyle={styles.list}
    ListEmptyComponent={<Text>{error || (loading ? 'Loading news...' : 'No articles match your preferences.')}</Text>}
    renderItem={({ item }) => <Pressable accessibilityRole="button" accessibilityLabel={item.title}
      onPress={() => navigation.navigate('Article', { fullArticleId: item.fullArticleId })} style={styles.card}>
      <Image source={{ uri: imageBase + item.img }} accessibilityLabel={item.title} style={styles.image} />
      <View style={styles.title}><Text style={styles.text}>{item.title}</Text></View>
    </Pressable>} />;
}
const styles = StyleSheet.create({
  list: { padding: 16, gap: 16 },
  card: { backgroundColor: 'white', borderRadius: 8, borderWidth: 1, borderColor: '#ccc', overflow: 'hidden' },
  image: { width: '100%', height: 150, resizeMode: 'cover' },
  title: { padding: 16 }, text: { fontSize: 20 }
});
